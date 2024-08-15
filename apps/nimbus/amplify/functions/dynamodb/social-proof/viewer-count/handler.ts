import type {
  DynamoDBBatchResponse,
  DynamoDBRecord,
  DynamoDBStreamHandler
} from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { updateSocialProof } from '../utils/updateSocialProof';

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'viewer-count-stream-handler'
});

/**
 * Handler for processing DynamoDB stream events and updating social proof data.
 *
 * @param event - The DynamoDB stream event.
 * @returns - The response containing any batch item failures.
 */
export const handler: DynamoDBStreamHandler = async (event) => {
  logger.debug(`Processing event: ${JSON.stringify(event)}`);
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

  // Iterate over each record in the event
  for (const record of event.Records) {
    logger.debug(`Processing record: ${record.eventID}`);
    logger.info(`Event Type: ${record.eventName}`);

    const parentId = getParentId(record);
    if (!parentId) {
      logger.warn(`No parentId found in record ${record.eventID}. Skipping.`);
      return;
    }
    const increment = getIncrement(record);
    if (increment === 0) {
      logger.info(
        `No increment needed for record ${record.eventID}. Skipping.`
      );
      return;
    }

    logger.info(`parentId: ${parentId}, increment= ${increment}`);
    if (parentId && increment != 0) {
      try {
        await updateSocialProof(parentId, logger, (old) => ({
          viewerCount: (old?.viewerCount ?? 0) + increment
        }));
      } catch (e) {
        logger.error(
          `Could not update viewer count for entity ID ${parentId} due to error: ${
            e instanceof GraphQLError ? JSON.stringify(e) : e
          }`
        );
        // Report the current event processing failed so it can be retried by the lambda
        errors.batchItemFailures.push({
          itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
        });
      }
    }
  }

  logger.info(`Processed ${event.Records.length} records.`);

  return errors;
};

function getParentId(record: DynamoDBRecord): string | null {
  if (record.eventName === 'INSERT') {
    return record.dynamodb?.NewImage?.entityId?.S ?? null;
  } else if (record.eventName === 'REMOVE') {
    return record.dynamodb?.OldImage?.entityId?.S ?? null;
  } else if (record.eventName === 'MODIFY') {
    return record.dynamodb?.NewImage?.entityId?.S ?? null;
  }
  return null;
}

function getIncrement(record: DynamoDBRecord): number {
  if (record.eventName === 'INSERT') return 1;
  if (record.eventName === 'REMOVE') return -1;
  return 0;
}
