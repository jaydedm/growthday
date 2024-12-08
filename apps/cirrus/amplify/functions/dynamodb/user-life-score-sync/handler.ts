import { Logger } from '@aws-lambda-powertools/logger';
import {
  PersonalizeEventsClient,
  PutUsersCommand
} from '@aws-sdk/client-personalize-events';
import { PutUsersCommandInput } from '@aws-sdk/client-personalize-events/dist-types/commands/PutUsersCommand';
import { AttributeValue } from 'aws-lambda/trigger/dynamodb-stream';
import { DailyLifescoreProps, User } from '../../types';

import type {
  DynamoDBBatchResponse,
  DynamoDBStreamEvent,
  DynamoDBStreamHandler
} from 'aws-lambda';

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

  // Iterate over each record in the event
  for (const record of event.Records) {
    logger.info(
      `Processing record: ${record.eventID} type: ${record.eventName}`
    );

    let userLifescore: User<DailyLifescoreProps> | null = null;
    switch (record.eventName) {
      case 'INSERT':
        userLifescore = toEntity(record.dynamodb?.NewImage);
        logEvent(record.eventName, userLifescore);
        break;
      case 'MODIFY':
        userLifescore = toEntity(record.dynamodb?.NewImage);
        logEvent(record.eventName, userLifescore);
        break;
      case 'REMOVE':
        userLifescore = toEntity(record.dynamodb?.OldImage);
        logEvent(record.eventName, userLifescore);
        break;
      default:
        logger.info(`Unknown event type ${record.eventName}`);
    }

    userLifescore && (await putUserToDataset(userLifescore, DATASET_ARN));
  }

  logger.info(`Processed ${event.Records.length} records.`);

  return errors;
};

function logEvent(eventName: string, user: User<any> | null) {
  logger.info(`${eventName} user ${user?.userId}`);
}

function toEntity(
  dbImage: { [key: string]: AttributeValue } | undefined
): User<DailyLifescoreProps> | null {
  if (!dbImage) {
    return null;
  }

  const userId = dbImage.id.S;

  if (!userId) {
    logger.info(`User ID is empty, cannot be process`);
    return null;
  }

  return {
    userId,
    properties: {
      averageScore: dbImage.averageScorePercentage.N,
      clarityScore: dbImage.clarityScore.N,
      courageScore: dbImage.courageScore.N,
      energyScore: dbImage.energyScore.N,
      influenceScore: dbImage.influenceScore.N,
      moodScore: dbImage.moodScore.N,
      movementScore: dbImage.movementScore.N,
      necessityScore: dbImage.necessityScore.N,
      nutritionScore: dbImage.nutritionScore.N,
      productivityScore: dbImage.productivityScore.N,
      sleepScore: dbImage.sleepScore.N
    }
  };
}

async function putUserToDataset(
  user: User<DailyLifescoreProps>,
  datasetArn: string
): Promise<any> {
  try {
    const params: PutUsersCommandInput = {
      datasetArn,
      users: [
        {
          userId: user.userId,
          properties: JSON.stringify(user.properties)
        }
      ]
    };

    logger.info(`Putting user ${user.userId} to users dataset`, {
      input: JSON.stringify(params, null, 2)
    });

    const response = await personalizeEvents.send(new PutUsersCommand(params));

    logger.info(`Successfully imported user ${user.userId}`);

    return response;
  } catch (error: any) {
    logger.error(`Error while importing to dataset ${datasetArn}`, {
      errorMessage: error.message,
      errorStack: error.stack
    });

    throw error;
  }
}
