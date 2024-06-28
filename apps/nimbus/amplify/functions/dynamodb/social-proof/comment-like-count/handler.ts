import type { DynamoDBBatchResponse, DynamoDBStreamHandler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { updateSocialProof } from '../utils/updateSocialProof';

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'comment-likes-count-stream-handler'
});

/**
 * Handler for processing DynamoDB stream events and updating social proof data.
 *
 * @param event - The DynamoDB stream event.
 * @returns - The response containing any batch item failures.
 */
export const handler: DynamoDBStreamHandler = async (event) => {
  logger.info(`Processing event: ${JSON.stringify(event)}`);
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

  // Iterate over each record in the event
  for (const record of event.Records) {
    logger.info(`Processing record: ${record.eventID}`);
    logger.info(`Event Type: ${record.eventName}`);

    let parentId = null;
    let increment = 0;

    // Determine if the record is an INSERT or REMOVE event
    // Extract entity ID and increment addition to the existing count
    if (record.eventName === 'INSERT') {
      const newImage = record.dynamodb?.NewImage;
      logger.info(
        `Insert operation with new Image: ${JSON.stringify(newImage)}`
      );
      parentId = newImage?.commentId?.S;
      increment = 1;
    } else if (record.eventName === 'REMOVE') {
      const oldImage = record.dynamodb?.OldImage;
      logger.info(
        `Delete operation with old Image: ${JSON.stringify(oldImage)}`
      );
      parentId = oldImage?.commentId?.S;
      increment = -1;
    }

    logger.info(`Updating ${parentId} by adding ${increment} to comment count`);
    try {
      if (parentId) {
        await updateSocialProof(parentId, logger, (old) => ({
          likesCount: (old?.likesCount ?? 0) + increment
        }));
      }
    } catch (e) {
      logger.error(
        `Could not update comments count for entity ID ${parentId} due to error: ${
          e instanceof GraphQLError ? JSON.stringify(e) : e
        }`
      );
      // Report the current event processing failed so it can be retried by the lambda
      errors.batchItemFailures.push({
        itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
      });
    }
  }

  logger.info(`Processed ${event.Records.length} records.`);

  return errors;
};
