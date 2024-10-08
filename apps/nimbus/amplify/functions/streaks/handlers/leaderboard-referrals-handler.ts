import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { SQSHandler, SQSBatchResponse } from 'aws-lambda';
import { Schema } from '../../../data/resource';
import { findUserByEmail } from '../../utils/cognito';
import {
  createLeaderboard,
  getCurrentMonthLeaderboard,
  updateLeaderboard
} from '../graphql';
import { FirstPromoterEvent } from '../types';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const userPoolId = process.env.AUTH_USERPOOL_ID;

const logger = new Logger({
  serviceName: 'LeaderboardReferralsHandler',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const supportEventTypes = [
  FirstPromoterEvent.LEAD_SIGNUP,
  FirstPromoterEvent.LEAD_BECOMES_REFERRAL
];

async function updateMonthlyLeaderboardReferrals(
  owner: string,
  month: string,
  eventType: FirstPromoterEvent
) {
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

      const updateInput: Schema['Leaderboard']['updateType'] = {
        owner,
        month,
        totalCoinsCount: currentMonthLeaderboard.totalCoinsCount,
        highestStreakCount: currentMonthLeaderboard.highestStreakCount,
        totalLeadsCount: currentMonthLeaderboard.totalLeadsCount
      };

      switch (eventType) {
        case FirstPromoterEvent.LEAD_SIGNUP:
          updateInput.totalLeadsCount = (updateInput.totalLeadsCount ?? 0) + 1;
          break;
        case FirstPromoterEvent.LEAD_BECOMES_REFERRAL:
          updateInput.totalReferralsCount =
            (updateInput.totalReferralsCount ?? 0) + 1;
          break;
      }

      await updateLeaderboard(updateInput, logger);

      logger.info(`Leaderboard updated successfully`, { owner, month });
    } else {
      logger.info(`Creating new leaderboard for user`, { owner, month });

      const createInput: Omit<
        Schema['Leaderboard']['createType'],
        'highestStreakCountAndTotalCoinsCount'
      > = {
        owner,
        month,
        userProfileId: owner,
        totalStreaksCount: 0,
        highestStreakCount: 0,
        totalCoinsCount: 0,
        totalReferralsCount: 0,
        totalLeadsCount: 0
      };

      switch (eventType) {
        case FirstPromoterEvent.LEAD_SIGNUP:
          createInput.totalLeadsCount = 1;
          break;
        case FirstPromoterEvent.LEAD_BECOMES_REFERRAL:
          createInput.totalReferralsCount = 1;
          break;
      }

      // Creating new leaderboard
      await createLeaderboard(createInput, logger);

      logger.info(`New leaderboard created successfully`, { owner, month });
    }
  } catch (error) {
    logger.error(`Error updating/creating leaderboard`, {
      owner,
      month,
      error
    });
    throw error;
  }
}

export const handler: SQSHandler = async (event) => {
  logger.debug(`Received SQS handler event`, { event });
  const errors: SQSBatchResponse = { batchItemFailures: [] };

  if (!userPoolId) {
    logger.error('User pool ID is missing from environment variables');
    return errors;
  }

  for (const record of event.Records) {
    logger.debug(`Processing SQS record`, {
      messageId: record.messageId,
      eventSource: record.eventSource
    });

    try {
      const detail = JSON.parse(record.body).detail;

      if (!detail?.properties?.event?.type) {
        logger.warn(`Missing event type in record`, {
          messageId: record.messageId
        });
        continue;
      }

      if (!supportEventTypes.includes(detail.properties.event.type)) {
        logger.warn(`Unsupported event type`, {
          messageId: record.messageId,
          eventType: detail.properties.event.type
        });
        continue;
      }

      const { promotion, promoter } = detail.properties.data;
      if (promoter.default_promotion_id !== promotion.id) {
        logger.warn(`Promoter's default promotion does not match`, {
          messageId: record.messageId,
          promoterId: promoter.id,
          promotionId: promotion.id
        });
        continue;
      }

      const user = await findUserByEmail({
        userPoolId,
        email: promoter.email,
        attributes: ['zoneinfo']
      });

      if (!user) {
        logger.warn(`User not found in Cognito`, { email: promoter.email });
        continue;
      }

      const timezone =
        user.Attributes?.find(({ Name }) => Name === 'zoneinfo')?.Value ||
        'UTC';

      const currentMonth = dayjs().tz(timezone).format('YYYY-MM');
      const owner = user.Username;

      if (!owner) {
        logger.warn(`Skipping record: 'owner' not present`, {
          messageId: record.messageId
        });
        continue;
      }

      await updateMonthlyLeaderboardReferrals(
        owner,
        currentMonth,
        detail.properties.event.type
      );
    } catch (error) {
      logger.error(`Error processing record`, {
        messageId: record.messageId,
        error
      });
      errors.batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }

  logger.info(`Finished processing ${event.Records.length} records.`);
  return errors;
};
