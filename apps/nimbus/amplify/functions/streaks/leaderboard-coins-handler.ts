import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { DynamoDBStreamHandler, DynamoDBBatchResponse } from 'aws-lambda';
import dayjs from 'dayjs';
import {
  createLeaderboard,
  getCurrentMonthLeaderboard,
  updateLeaderboard
} from './graphql';

import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

const logger = new Logger({
  serviceName: 'LeaderboardCoinsHandler',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export const handler: DynamoDBStreamHandler = async (event) => {
  logger.debug(`Received DynamoDB stream event`, { event });
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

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

    const month = dayjs.utc(date).format('YYYY-MM');
    logger.debug(`Calculated month for leaderboard`, { month, date });

    try {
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
            totalCoinsCount:
              (currentMonthLeaderboard.totalCoinsCount ?? 0) + coinsAdded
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
            totalCoinsCount: coinsAdded
          },
          logger
        );

        logger.info(`New leaderboard created successfully`, { owner, month });
      }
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
