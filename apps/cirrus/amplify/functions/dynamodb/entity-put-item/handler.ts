import { Logger } from '@aws-lambda-powertools/logger';
import {
  PutItemsCommand,
  PersonalizeEventsClient
} from '@aws-sdk/client-personalize-events';
import { PutItemsCommandInput } from '@aws-sdk/client-personalize-events/dist-types/commands/PutItemsCommand';

import { toTimestamp } from '../../../utils/time';

import { AttributeValue } from 'aws-lambda/trigger/dynamodb-stream';
import { Entity, EntityType } from '../../types';

import type {
  DynamoDBBatchResponse,
  DynamoDBStreamEvent,
  DynamoDBStreamHandler
} from 'aws-lambda';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'EntityStreamPutItemHandler'
});

const { AWS_REGION = 'us-east-1', DATASET_ARN = '' } = process.env;

const personalizeEvents = new PersonalizeEventsClient({
  region: AWS_REGION
});

/**
 * Handles DynamoDB stream events on `entity` table updates.
 *
 * @param event - The DynamoDB stream event.
 * @returns - An object representing any errors encountered during processing.
 */
export const handler: DynamoDBStreamHandler = async (
  event: DynamoDBStreamEvent
) => {
  logger.info(`Processing event: ${JSON.stringify(event)}`);
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

  // Iterate over each record in the event
  for (const record of event.Records) {
    logger.info(`Processing ${record.eventName} record: ${record.eventID}`);

    let entity: Entity | null = null;
    switch (record.eventName) {
      case 'INSERT':
        entity = toEntity(record.dynamodb?.NewImage);
        logEvent(record.eventName, entity);
        break;
      case 'MODIFY':
        entity = toEntity(record.dynamodb?.NewImage);
        logEvent(record.eventName, entity);
        break;
      case 'REMOVE':
        // AWS Personalise doesn't support item deletion
        // Therefore, we handle deleted items as unpublished
        entity = toEntity(record.dynamodb?.OldImage, true);
        logEvent(record.eventName, entity);
        break;
      default:
        logger.info(`Unknown event type ${record.eventName}`);
    }

    // Only a subset of entities is used for training
    if (entity && entity.entityType in EntityType) {
      await putItemToDataset(entity, DATASET_ARN);
    } else {
      logger.info(`${entity?.entityType} is not of supported entity types`);
    }
  }

  logger.info(`Processed ${event.Records.length} records.`);

  return errors;
};

function logEvent(eventName: string, entity: Entity | null) {
  logger.info(
    `${eventName} entity ${entity?.entityType} slugId: ${entity?.slugId}`
  );
}

function toEntity(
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
    createdAt: dbImage.createdAt?.S,
    updatedAt: dbImage.updatedAt?.S,
    publishAt: unpublish ? null : dbImage.publishAt?.S
  };
}

async function putItemToDataset(
  entity: Entity,
  datasetArn: string
): Promise<any> {
  try {
    logger.info(`Put item ${entity.slugId} to dataset`);

    const params: PutItemsCommandInput = {
      datasetArn,
      items: [
        {
          itemId: entity.slugId,
          properties: JSON.stringify({
            genres: entity.entityType,
            title: entity.title,
            published: entity.publishAt ? 'True' : 'False',
            creationTimestamp: toTimestamp(entity.createdAt)
          })
        }
      ]
    };

    const response = await personalizeEvents.send(new PutItemsCommand(params));

    logger.info(`Successfully imported item ${entity.slugId}`);

    return response;
  } catch (err: any) {
    logger.error(`Error while importing to dataset ${datasetArn}`, {
      errorMessage: err.message,
      errorStack: err.stack
    });
  }
}
