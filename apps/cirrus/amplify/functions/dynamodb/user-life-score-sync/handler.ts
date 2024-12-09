import { Logger } from '@aws-lambda-powertools/logger';
import {
  PersonalizeEventsClient,
  PutUsersCommand
} from '@aws-sdk/client-personalize-events';
import { PutUsersCommandInput } from '@aws-sdk/client-personalize-events/dist-types/commands/PutUsersCommand';
import {
  AttributeValue,
  DynamoDBRecord
} from 'aws-lambda/trigger/dynamodb-stream';
import { DailyLifescoreProps, User } from '../../types';

import type {
  DynamoDBBatchResponse,
  DynamoDBStreamEvent,
  DynamoDBStreamHandler
} from 'aws-lambda';
import { toInt, toUserId } from '../mapping';
import { chunks } from '../../../utils/common';
import { LIMIT_DATASET_PUT_ITEMS } from '../../../constants';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'UserLifescoreSyncHandler'
});

const { AWS_REGION = 'us-east-1', DATASET_ARN = '' } = process.env;

const personalizeEvents = new PersonalizeEventsClient({
  region: AWS_REGION
});

/**
 * Handles DynamoDB stream events on `DailyLifescore` table updates.
 *
 * @param event - The DynamoDB stream event.
 * @returns - An object representing any errors encountered during processing.
 */
export const handler: DynamoDBStreamHandler = async (
  event: DynamoDBStreamEvent
) => {
  logger.info(`Received ${event.Records.length} records`, {
    event: JSON.stringify(event, null, 2)
  });

  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };
  const recordChunks = [...chunks(event.Records, LIMIT_DATASET_PUT_ITEMS)];

  for (const records of recordChunks) {
    logger.info(`Processing chunk of ${records.length} records`);

    const users = records.map(toUser).filter((it) => it !== null);

    if (users?.length) {
      await putUserToDataset(users, DATASET_ARN);
    }
  }

  logger.info(`Processed ${event.Records.length} records.`);

  return errors;
};

function logEvent(eventName: string, user: User<any> | null) {
  logger.info(`${eventName} user ${user?.userId}`);
}

function toUser(record: DynamoDBRecord): User<DailyLifescoreProps> | null {
  logger.info(`Processing record: ${record.eventID} type: ${record.eventName}`);

  let userLifescore: User<DailyLifescoreProps> | null = null;

  switch (record.eventName) {
    case 'INSERT':
      userLifescore = toUserFromDbItem(record.dynamodb?.NewImage);
      logEvent(record.eventName, userLifescore);
      break;
    case 'MODIFY':
      userLifescore = toUserFromDbItem(record.dynamodb?.NewImage);
      logEvent(record.eventName, userLifescore);
      break;
    case 'REMOVE':
      logger.info(`User life score removed, skipping`);
      break;
    default:
      logger.info(`Unknown event type ${record.eventName}`);
  }

  return userLifescore;
}

function toUserFromDbItem(
  dbImage: { [key: string]: AttributeValue } | undefined
): User<DailyLifescoreProps> | null {
  if (!dbImage) {
    return null;
  }

  const userId = toUserId(dbImage.owner.S);

  if (!userId) {
    logger.info(`User ID is empty, cannot be process`);
    return null;
  }

  return {
    userId,
    properties: {
      averageScore: toInt(dbImage, 'averageScorePercentage'),
      clarityScore: toInt(dbImage, 'clarityScore'),
      courageScore: toInt(dbImage, 'courageScore'),
      energyScore: toInt(dbImage, 'energyScore'),
      influenceScore: toInt(dbImage, 'influenceScore'),
      moodScore: toInt(dbImage, 'moodScore'),
      movementScore: toInt(dbImage, 'movementScore'),
      necessityScore: toInt(dbImage, 'necessityScore'),
      nutritionScore: toInt(dbImage, 'nutritionScore'),
      productivityScore: toInt(dbImage, 'productivityScore'),
      sleepScore: toInt(dbImage, 'sleepScore')
    }
  };
}

async function putUserToDataset(
  users: User<DailyLifescoreProps>[],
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

    logger.info(
      `Successfully imported ${users.length} users`,
      JSON.stringify(users.map((it) => it.userId))
    );

    return response;
  } catch (error: any) {
    logger.error(`Error while importing to dataset ${datasetArn}`, {
      errorMessage: error.message,
      errorStack: error.stack
    });

    throw error;
  }
}
