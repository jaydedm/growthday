import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { DynamoDBStreamHandler, DynamoDBBatchResponse } from 'aws-lambda';
import dayjs from 'dayjs';
import { getUserAttributes } from '../../utils/cognito';
import {
  createLeaderboard,
  getCurrentMonthLeaderboard,
  updateLeaderboard,
  getUserProfile,
  updateUserProfile,
  getGrowthCoinTransaction
} from '../graphql';

import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const logger = new Logger({
  serviceName: 'LeaderboardCoinsHandler',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const userPoolId = process.env.AUTH_USERPOOL_ID;

async function updateMonthlyLeaderboardCoins(
  owner: string,
  month: string,
  coinsAddedThisMonth: number
) {
  const currentMonthLeaderboard = await getCurrentMonthLeaderboard(
    owner,
    month,
    logger
  );

  if (currentMonthLeaderboard) {
    logger.info(`Updating existing leaderboard`, {
      month: currentMonthLeaderboard.month,
      owner: currentMonthLeaderboard.owner
    });

    await updateLeaderboard(
      {
        owner,
        month,
        totalCoinsCount: coinsAddedThisMonth,
        highestStreakCount: currentMonthLeaderboard.highestStreakCount,
        totalReferralsCount: currentMonthLeaderboard.totalReferralsCount,
        totalLeadsCount: currentMonthLeaderboard.totalLeadsCount
      },
      logger
    );

    logger.info(`Leaderboard updated successfully`, { owner, month });
  } else {
    logger.info(`Creating new leaderboard for user`, { owner, month });

    // Creating new leaderboard
    await createLeaderboard(
      {
        owner,
        month,
        userProfileId: owner,
        totalStreaksCount: 0,
        highestStreakCount: 0,
        totalReferralsCount: 0,
        totalLeadsCount: 0,
        totalCoinsCount: coinsAddedThisMonth
      },
      logger
    );

    logger.info(`New leaderboard created successfully`, { owner, month });
  }
}

async function updateUserProfileTotalCoins(owner: string, endBalance: number) {
  const userProfile = await getUserProfile(owner, logger);

  if (!userProfile) {
    throw new Error('User profile does not exists for this user');
  }
  logger.info(`Updating existing user profile`, {
    owner: userProfile.owner
  });

  await updateUserProfile(
    {
      owner,
      totalCoinsCount: endBalance
    },
    logger
  );

  logger.info(`User profile updated successfully`, { owner, endBalance });
}

export const handler: DynamoDBStreamHandler = async (event) => {
  logger.debug(`Received DynamoDB stream event`, { event });
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

  if (!userPoolId) {
    logger.error('User pool ID is missing from environment variables');
    return errors;
  }

  for (const record of event.Records) {
    logger.debug(`Processing DynamoDB record`, {
      eventID: record.eventID,
      eventName: record.eventName
    });

    // Skip 'REMOVE' events
    if (record.eventName === 'REMOVE') {
      logger.warn(`Skipping 'REMOVE' event record`, {
        eventID: record.eventID
      });
      continue;
    }

    // Extract necessary fields from the DynamoDB record
    const newImage = record.dynamodb?.NewImage;

    const date = newImage?.createdAt?.S;
    const coinsAdded = newImage?.coinsAdded?.N
      ? parseInt(newImage.coinsAdded.N)
      : 0;
    const endBalance = newImage?.endBalance?.N
      ? parseInt(newImage.endBalance.N)
      : 0;
    const owner = newImage?.owner?.S;

    logger.debug(`Extracted data from DynamoDB record`, {
      eventID: record.eventID,
      date,
      coinsAdded,
      owner
    });

    // Validate fields
    if (!owner || !date) {
      logger.warn(`Skipping record due to missing data`, {
        eventID: record.eventID,
        missingFields: {
          owner: !owner,
          date: !date
        }
      });
      continue;
    }

    if (coinsAdded <= 0) {
      logger.warn(`Skipping record: invalid 'coinsAdded'`, {
        eventID: record.eventID,
        coinsAdded
      });
      continue;
    }

    if (endBalance <= 0) {
      logger.warn(`Skipping record: invalid 'endBalance'`, {
        eventID: record.eventID,
        endBalance
      });
      continue;
    }

    const { zoneinfo: timezone } = await getUserAttributes({
      userPoolId,
      username: owner
    });

    const startOfMonth = dayjs
      .utc(date)
      .tz(timezone)
      .startOf('month')
      .toISOString();
    const month = dayjs.utc(date).tz(timezone).format('YYYY-MM');

    logger.debug(`Calculated month for leaderboard`, {
      month,
      date,
      startOfMonth
    });

    const growthCoinTransaction = await getGrowthCoinTransaction(
      owner,
      startOfMonth,
      logger
    );

    const coinsAddedThisMonth =
      endBalance - (growthCoinTransaction?.startBalance ?? 0);

    logger.debug(`Coins added this month`, {
      growthCoinTransaction,
      coinsAddedThisMonth
    });

    try {
      await Promise.all([
        updateMonthlyLeaderboardCoins(owner, month, coinsAddedThisMonth),
        updateUserProfileTotalCoins(owner, endBalance)
      ]);
    } catch (error: any) {
      logger.error(`Error processing record`, {
        eventID: record.eventID,
        error: error.message
      });
      errors.batchItemFailures.push({
        itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
      });
    }
  }

  logger.info(`Finished processing ${event.Records.length} records.`);
  return errors;
};
