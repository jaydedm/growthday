import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { DynamoDBStreamHandler, DynamoDBBatchResponse } from 'aws-lambda';
import dayjs from 'dayjs';
import {
  createLeaderboard,
  createLeaderboardDashboardStreak,
  getCurrentMonthLeaderboard,
  updateLeaderboard
} from '../graphql';

import utc from 'dayjs/plugin/utc';
import { LeaderboardSelectedSet } from '../types';
import { calculateMonthStreakCount } from '../utils/calculate-month-streak-count';
import { createPaddedSortKey } from '../utils/create-sort-key';

dayjs.extend(utc);

const logger = new Logger({
  serviceName: 'LeaderboardStreaksHandler',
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
    const startDate = newImage?.startDate?.S;
    const lastActiveDate = newImage?.lastActiveDate?.S;
    const dashboardStreakId = newImage?.id?.S;
    const owner = newImage?.owner?.S;
    const currentMonth = dayjs.utc(lastActiveDate).startOf('month');
    const count = calculateMonthStreakCount(
      currentMonth,
      startDate,
      lastActiveDate
    );

    logger.debug(`Extracted data from DynamoDB record`, {
      eventID: record.eventID,
      startDate,
      lastActiveDate,
      dashboardStreakId,
      owner,
      count
    });

    // Validate fields
    if (!dashboardStreakId || !owner || !lastActiveDate) {
      logger.warn(`Skipping record due to missing data`, {
        eventID: record.eventID,
        missingFields: {
          dashboardStreakId: !dashboardStreakId,
          owner: !owner,
          lastActiveDate: !lastActiveDate
        }
      });
      continue;
    }

    if (count <= 0) {
      logger.warn(`Skipping record: invalid 'count'`, {
        eventID: record.eventID,
        count
      });
      continue;
    }

    const month = dayjs.utc(lastActiveDate).format('YYYY-MM');
    logger.debug(`Calculated month for leaderboard`, { month, lastActiveDate });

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

        // Find if the current dashboard streak is a part of the monthly leaderboard or not
        const existingActiveStreak = (
          currentMonthLeaderboard.dashboardStreaks as any
        ).items.find(
          (streak: LeaderboardSelectedSet['dashboardStreaks'][number]) =>
            streak.dashboardStreak?.id === dashboardStreakId
        );

        // Calculating the highest streak count and total streaks count
        let highestStreakCount = currentMonthLeaderboard.highestStreakCount;
        let totalStreaksCount = 0;

        // Loop through existing dashboard streaks for the monthly leaderboard to find the highest streak count
        // and also keep adding to total streaks count
        (currentMonthLeaderboard.dashboardStreaks as any).items.forEach(
          (streak: LeaderboardSelectedSet['dashboardStreaks'][number]) => {
            if (streak.dashboardStreak) {
              const streakCount = calculateMonthStreakCount(
                currentMonth,
                streak.dashboardStreak.startDate,
                streak.dashboardStreak.lastActiveDate
              );
              totalStreaksCount += streakCount;

              if (streakCount > highestStreakCount) {
                highestStreakCount = streakCount;
              }
            }
          }
        );

        logger.debug(`Calculated total streak counts`, {
          totalStreaksCount,
          highestStreakCount
        });

        // If the current dashboard streak is not part of monthly leaderboard already, add it to calculations
        // and also attach this streak to the monthly leaderboard
        if (!existingActiveStreak) {
          totalStreaksCount += count;
          highestStreakCount = Math.max(highestStreakCount, count);

          await createLeaderboardDashboardStreak(
            {
              owner,
              dashboardStreakId,
              month
            },
            logger
          );

          logger.debug(`Attached new streak to leaderboard`, {
            dashboardStreakId,
            owner,
            month
          });
        }

        await updateLeaderboard(
          {
            owner,
            month,
            totalStreaksCount,
            highestStreakCount,
            totalCoinsCount: currentMonthLeaderboard.totalCoinsCount,
            totalReferralsCount: currentMonthLeaderboard.totalReferralsCount,
            totalLeadsCount: currentMonthLeaderboard.totalLeadsCount
          },
          logger
        );

        logger.info(`Leaderboard updated successfully`, { owner, month });
      } else {
        logger.info(`Creating new leaderboard for user`, { owner, month });

        // Creating new leaderboard, and also attaching dashboard streak to the monthly leaderboard
        await Promise.all([
          createLeaderboard(
            {
              owner,
              month,
              userProfileId: owner,
              totalStreaksCount: count,
              highestStreakCount: count,
              totalCoinsCount: 0,
              totalReferralsCount: 0,
              totalLeadsCount: 0
            },
            logger
          ),
          createLeaderboardDashboardStreak(
            {
              owner,
              dashboardStreakId,
              month
            },
            logger
          )
        ]);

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
