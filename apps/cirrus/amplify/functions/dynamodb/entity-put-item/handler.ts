import { Logger } from '@aws-lambda-powertools/logger';
import {
  PutItemsCommand,
  PersonalizeEventsClient
} from '@aws-sdk/client-personalize-events';
import { PutItemsCommandInput } from '@aws-sdk/client-personalize-events/dist-types/commands/PutItemsCommand';

import { toTimestamp } from '../../../utils/time';

import {
  AttributeValue,
  DynamoDBRecord
} from 'aws-lambda/trigger/dynamodb-stream';
import { Entity, EntityType } from '../../types';

import type {
  DynamoDBBatchResponse,
  DynamoDBStreamEvent,
  DynamoDBStreamHandler
} from 'aws-lambda';
import { chunks, joinToString } from '../../../utils/common';
import {
  LIMIT_CATEGORICAL_DATA,
  LIMIT_DATASET_PUT_ITEMS
} from '../../../constants';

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
  logger.info(`Received ${event.Records.length} records`, { event });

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
      entity = toEntityFromImage(record.dynamodb?.NewImage);
      logEvent(record.eventName, entity);
      break;
    case 'MODIFY':
      entity = toEntityFromImage(record.dynamodb?.NewImage);
      logEvent(record.eventName, entity);
      break;
    case 'REMOVE':
      // AWS Personalise doesn't support item deletion
      // Therefore, we handle deleted items as unpublished
      entity = toEntityFromImage(record.dynamodb?.OldImage, true);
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

function toEntityFromImage(
  dbImage: { [key: string]: AttributeValue } | undefined,
  unpublish: boolean = false
): Entity | null {
  if (!dbImage) {
    return null;
  }

  const slugId = dbImage.slugId.S;
  const entityType = dbImage.entityType.S;

  if (!slugId || !entityType) {
    logger.info(`Slug ID or entity type is empty, cannot process`);
    return null;
  }

  return {
    slugId,
    entityType,
    title: dbImage.title?.S,
    keywords: joinKeywords(dbImage.keywords?.L),
    createdAt: dbImage.createdAt?.S,
    updatedAt: dbImage.updatedAt?.S,
    publishAt: unpublish ? null : dbImage.publishAt?.S
  };
}

function logEvent(eventName: string, entity: Entity | null) {
  logger.info(
    `${eventName} entity ${entity?.entityType} slugId: ${entity?.slugId}`
  );
}

function joinKeywords(keywords: AttributeValue[] | undefined): string | null {
  if (!keywords) {
    return null;
  }
  return joinToString(
    keywords.map((it) => it?.S).filter((it) => it) as string[],
    LIMIT_CATEGORICAL_DATA
  );
}

async function putItemsToDataset(
  entities: Entity[],
  datasetArn: string
): Promise<any> {
  try {
    logger.info(`Put ${entities.length} items to dataset`);

    const params: PutItemsCommandInput = {
      datasetArn,
      items: entities.map((entity) => {
        return {
          itemId: entity.slugId,
          properties: JSON.stringify({
            genres: entity.entityType,
            title: entity.title,
            keywords: entity.keywords,
            published: entity.publishAt ? 'True' : 'False',
            creationTimestamp: toTimestamp(entity.createdAt)
          })
        };
      })
    };

    const response = await personalizeEvents.send(new PutItemsCommand(params));

    logger.info(
      `Successfully imported ${entities.length} items`,
      JSON.stringify(entities.map((it) => it.slugId))
    );

    return response;
  } catch (err: any) {
    logger.error(
      `Error while importing items ${entities.map((it) => it.slugId)}`,
      err
    );
    throw err;
  }
}
