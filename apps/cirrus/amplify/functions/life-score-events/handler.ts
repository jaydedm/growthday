import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import {
  PersonalizeEventsClient,
  PutUsersCommand
} from '@aws-sdk/client-personalize-events';
import { PutUsersCommandInput } from '@aws-sdk/client-personalize-events/dist-types/commands/PutUsersCommand';
import { RudderAwsEventBridgeEvent, RudderEventName, User } from '../types';

import type { SQSEvent } from 'aws-lambda';
import { chunks } from '../../utils/common';
import { LIMIT_DATASET_PUT_ITEMS } from '../../constants';
import { LifeScoreEvent, LifeScoreProps, LifeScoreType } from './types';

const { AWS_REGION = 'us-east-1', DATASET_ARN = '', LOG_LEVEL } = process.env;

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'LifeScoreHandler'
});

const personalizeEvents = new PersonalizeEventsClient({
  region: AWS_REGION
});

/**
 * Lambda handler that processes Life Score Events from web and mobile.
 * The handler updates AWS Personalize `USER` dataset.
 *
 * Note: We cannot process DynamoDB stream events from `UserLifeScore` table
 * because the USER dataset uses user UUID instead of user ID.
 */
export const handler = async (sqsEvent: SQSEvent): Promise<any> => {
  logger.info(`Received ${sqsEvent.Records.length} records`);
  logger.info('SQS event', JSON.stringify(sqsEvent, null, 2));

  try {
    const rudderStackEvents: RudderAwsEventBridgeEvent<LifeScoreEvent>[] =
      sqsEvent.Records.map((it) => JSON.parse(it.body)).filter(isDailyEvent);

    const recordChunks = [
      ...chunks(rudderStackEvents, LIMIT_DATASET_PUT_ITEMS)
    ];

    for (const records of recordChunks) {
      logger.info(`Processing chunk of ${records.length} records`);

      const users = records.map(toUser).filter((it) => it !== null);

      if (users?.length) {
        await putUserToDataset(users, DATASET_ARN);
      }
    }

    const msg = `Processed ${sqsEvent.Records.length} life score events`;

    logger.info(msg);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: msg
      })
    };
  } catch (error: any) {
    logger.error('Error while processing life score events', error);
    throw error;
  }
};

function isDailyEvent(
  event: RudderAwsEventBridgeEvent<LifeScoreEvent> | undefined | null
): boolean {
  if (!event) {
    return false;
  }

  // Event bus rule should forward the `lifescore_completed` events only
  const eventName = event.detail.event;
  if (eventName !== RudderEventName.LIFESCORE_COMPLETED) {
    logger.warn(`Skipping event ${eventName}, fix event bus rule!`);
    return false;
  }

  // We update `USER` dataset with the `DAILY` life score only
  const scoreType = event.detail.properties.score_type;
  if (scoreType !== LifeScoreType.DAILY) {
    logger.info(`Skipping score type ${scoreType}`);
    return false;
  }

  return true;
}

function toUser(
  event: RudderAwsEventBridgeEvent<LifeScoreEvent>
): User<LifeScoreProps> | null {
  const props = event.detail.properties;
  const scoreMap = props.score_map;
  return {
    userId: event.detail.userId,
    properties: {
      averageScore: props.average_score_percentage,
      clarityScore: scoreMap.clarity,
      courageScore: scoreMap.courage,
      energyScore: scoreMap.energy,
      influenceScore: scoreMap.influence,
      moodScore: scoreMap.mood,
      movementScore: scoreMap.movement,
      necessityScore: scoreMap.necessity,
      nutritionScore: scoreMap.nutrition,
      productivityScore: scoreMap.productivity,
      sleepScore: scoreMap.sleep
    }
  };
}

async function putUserToDataset(
  users: User<LifeScoreProps>[],
  datasetArn: string
): Promise<any> {
  try {
    const params: PutUsersCommandInput = {
      datasetArn,
      users: users.map((it) => {
        return {
          userId: it.userId,
          properties: JSON.stringify(it.properties)
        };
      })
    };

    logger.info(`Putting users to users dataset`, {
      input: JSON.stringify(params, null, 2)
    });

    const response = await personalizeEvents.send(new PutUsersCommand(params));

    logger.info(`Successfully imported ${users.length} users`, {
      users: JSON.stringify(users.map((it) => it.userId))
    });

    return response;
  } catch (error: any) {
    logger.error(`Error while importing to dataset ${datasetArn}`, {
      errorMessage: error.message,
      errorStack: error.stack
    });

    throw error;
  }
}
