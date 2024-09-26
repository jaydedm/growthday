import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { DynamoDBStreamHandler, DynamoDBBatchResponse } from 'aws-lambda';
import dayjs from 'dayjs';
import {
  createDashboardStreak,
  getActiveDashboardStreak,
  updateDashboardStreak
} from '../graphql';

import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

const logger = new Logger({
  serviceName: 'DashboardStreakHandler',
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

    // Check if the record is a 'REMOVE' event
    if (record.eventName === 'REMOVE') {
      logger.warn(`Skipping 'REMOVE' event record`, {
        eventID: record.eventID
      });
      continue;
    }

    // Extract necessary fields from the DynamoDB record
    const newImage = record.dynamodb?.NewImage;
    const completeTime = newImage?.completeTime?.S;
    const owner = newImage?.owner?.S;
    const date = newImage?.date?.S;

    // Validate fields
    if (!completeTime) {
      logger.warn(`Skipping record: 'completeTime' not present`, {
        eventID: record.eventID
      });
      continue;
    }

    if (!owner) {
      logger.warn(`Skipping record: 'owner' not present`, {
        eventID: record.eventID
      });
      continue;
    }

    if (!date) {
      logger.warn(`Skipping record: 'date' not present`, {
        eventID: record.eventID
      });
      continue;
    }

    const yesterdayDate = dayjs
      .utc(date)
      .subtract(1, 'day')
      .format('YYYY-MM-DD');

    try {
      const activeStreak = await getActiveDashboardStreak(
        owner,
        yesterdayDate,
        logger
      );

      if (activeStreak) {
        logger.info(`Active streak found, updating`, {
          streakID: activeStreak.id
        });

        if (
          dayjs.utc(activeStreak.lastActiveDate).isSame(dayjs.utc(date), 'day')
        ) {
          logger.info(`Active streak already updated for today`, {
            streakID: activeStreak.id
          });
          continue;
        }

        await updateDashboardStreak(
          {
            id: activeStreak.id,
            lastActiveDate: date,
            count: activeStreak.count + 1
          },
          logger
        );

        logger.info(`Dashboard streak updated successfully`, {
          streakID: activeStreak.id
        });
      } else {
        logger.info(`No active streak found, creating new streak`, { owner });

        await createDashboardStreak(
          {
            owner,
            startDate: date,
            lastActiveDate: date,
            count: 1
          },
          logger
        );

        logger.info(`New dashboard streak created successfully`, { owner });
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
