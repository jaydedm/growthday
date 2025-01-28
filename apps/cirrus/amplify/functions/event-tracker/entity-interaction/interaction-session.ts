import { RudderEvent } from '../../types';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import {
  AttributeValue,
  DynamoDBClient,
  PutItemCommand,
  QueryCommand
} from '@aws-sdk/client-dynamodb';
import dayjs from 'dayjs';
import { FrontEndEvent } from '../types';

/**
 * TTL in hours for event interactions in Dynamo.
 */
const DEFAULT_TTL_HOURS = 10;

const logger = new Logger({
  serviceName: 'EntityEventTrackerHandler',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

const { AWS_REGION = 'us-east-1', ENTITY_INTERACTION_TABLE = '' } = process.env;

const dynamodbClient = new DynamoDBClient({ region: AWS_REGION });

/**
 * Retrieves all entity IDs associated with a given interaction session.
 */
export async function getElementIdsForSession(
  sessionId: string
): Promise<string[]> {
  logger.debug(`Getting all by interaction session ID: ${sessionId}`);

  const params = {
    ExpressionAttributeValues: {
      ':sessionId': {
        S: sessionId
      }
    },
    KeyConditionExpression: `sessionId = :sessionId`,
    TableName: ENTITY_INTERACTION_TABLE
  };

  logger.info(`Get all params: ${JSON.stringify(params)}`);

  const response = await dynamodbClient.send(new QueryCommand(params));
  const items = response?.Items ?? [];
  const elementIds = items
    .map((it) => {
      return it.elementId.S;
    })
    .filter((it) => it) as string[];

  logger.info('Retrieved element IDs:', elementIds as any);

  return elementIds;
}

/**
 * Stores an interaction event with associated interaction session ID
 * in the DynamoDB table.
 */
export async function putInteractionEventToDynamo(
  event: RudderEvent<FrontEndEvent>
): Promise<any> {
  try {
    const item = toDynamoItem(event);
    if (!item) {
      return;
    }

    const params = {
      Item: item,
      TableName: ENTITY_INTERACTION_TABLE
    };

    logger.info(`Storing interaction event for user: ${event.userId}`, {
      params: JSON.stringify(params, null, 2)
    });

    const response = await dynamodbClient.send(new PutItemCommand(params));

    logger.debug(`Stored event for user: ${event.userId}`);

    return response;
  } catch (err: any) {
    logger.error(`Error while storing event in Dynamo`, {
      errorMessage: err.message,
      errorStack: err.stack
    });
  }
}

function toDynamoItem(
  event: RudderEvent<FrontEndEvent>
): Record<string, AttributeValue> | null {
  const props = event.properties;

  if (!props.interactionSessionId) {
    logger.warn('Interaction session ID is missing in interaction event');
    return null;
  }
  if (!props.element_id) {
    logger.warn('Element ID is missing in interaction event');
    return null;
  }

  return {
    sessionId: {
      S: props.interactionSessionId
    },
    messageId: {
      S: event.messageId
    },
    elementId: {
      S: props.element_id
    },
    timestamp: {
      S: event.timestamp
    },
    ttl: {
      N: dayjs().add(DEFAULT_TTL_HOURS, 'hour').unix().toString()
    },
    userId: {
      S: event.userId
    }
  };
}
