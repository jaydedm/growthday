import { Logger } from '@aws-lambda-powertools/logger';
import {
  PutItemsCommand,
  PersonalizeEventsClient
} from '@aws-sdk/client-personalize-events';
import { PutItemsCommandInput } from '@aws-sdk/client-personalize-events/dist-types/commands/PutItemsCommand';

import { toTimestamp } from '../../../utils/time';

import { DynamoDBRecord } from 'aws-lambda/trigger/dynamodb-stream';
import { Entity, EntityType } from '../../types';

import type {
  DynamoDBBatchResponse,
  DynamoDBStreamEvent,
  DynamoDBStreamHandler
} from 'aws-lambda';
import { chunks } from '../../../utils/common';
import { LIMIT_DATASET_PUT_ITEMS } from '../../../constants';
import { toEntityFromDbItem } from '../mapping';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'EntityStreamPutItemHandler'
});

const { AWS_REGION = 'us-east-1', DATASET_ARN = '' } = process.env;

const personalizeEvents = new PersonalizeEventsClient({
  region: AWS_REGION
});

/**
 * Handles DynamoDB stream events on `Entity` table updates.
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

    const entities = records.map(toEntity).filter((it) => it !== null);

    if (entities?.length) {
      await putItemsToDataset(entities, DATASET_ARN);
    }
  }

  logger.info(`Processed ${event.Records.length} records.`);

  return errors;
};

function toEntity(record: DynamoDBRecord) {
  let entity: Entity | null = null;
  switch (record.eventName) {
    case 'INSERT':
      entity = toEntityFromDbItem(record.dynamodb?.NewImage);
      logEvent(record.eventName, entity);
      break;
    case 'MODIFY':
      entity = toEntityFromDbItem(record.dynamodb?.NewImage);
      logEvent(record.eventName, entity);
      break;
    case 'REMOVE':
      // AWS Personalise doesn't support item deletion
      // Therefore, we handle deleted items as unpublished
      entity = toEntityFromDbItem(record.dynamodb?.OldImage, true);
      logEvent(record.eventName, entity);
      break;
    default:
      logger.info(`Unknown event type ${record.eventName}`);
  }

  // Only a subset of entities is used for training
  if (!entity || !(entity.entityType in EntityType)) {
    logger.info(`${entity?.entityType} is not of supported entity types`);
    return null;
  }

  return entity;
}

function logEvent(eventName: string, entity: Entity | null) {
  logger.info(`${eventName} entity ${entity?.entityType} id: ${entity?.id}`);
}

async function putItemsToDataset(
  entities: Entity[],
  datasetArn: string
): Promise<any> {
  try {
    const params: PutItemsCommandInput = {
      datasetArn,
      items: entities.map((entity) => {
        return {
          itemId: entity.id,
          properties: JSON.stringify({
            genres: entity.entityType,
            title: entity.title,
            tags: entity.tags,
            published: entity.publishAt ? 'True' : 'False',
            creationTimestamp: toTimestamp(entity.createdAt)
          })
        };
      })
    };

    logger.info(`Putting ${entities.length} items to dataset`, {
      input: JSON.stringify(params, null, 2)
    });

    const response = await personalizeEvents.send(new PutItemsCommand(params));

    logger.info(
      `Successfully imported ${entities.length} items`,
      JSON.stringify(entities.map((it) => it.id))
    );

    return response;
  } catch (err: any) {
    logger.error(
      `Error while importing items ${entities.map((it) => it.id)}`,
      err
    );
    throw err;
  }
}
