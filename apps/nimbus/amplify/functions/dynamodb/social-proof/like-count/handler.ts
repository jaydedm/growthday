import type { DynamoDBBatchResponse, DynamoDBStreamHandler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { appsyncClient } from '../appsync-client';
import {
  createSocialProofMutation,
  getSocialProofQuery,
  updateSocialProofMutation
} from '../graphql';
import { SocialProofSelectedSet } from '../types';

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'social-proof-likes-count-stream-handler'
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

    let entityId = null;
    let increment = 0;

    // Determine if the record is an INSERT or REMOVE event
    // Extract entity ID and increment addition to the existing count
    if (record.eventName === 'INSERT') {
      const newImage = record.dynamodb?.NewImage;
      logger.info(
        `Insert operation with new Image: ${JSON.stringify(newImage)}`
      );
      entityId = newImage?.entityId?.S;
      increment = 1;
    } else if (record.eventName === 'REMOVE') {
      const oldImage = record.dynamodb?.OldImage;
      logger.info(
        `Delete operation with old Image: ${JSON.stringify(oldImage)}`
      );
      entityId = oldImage?.entityId?.S;
      increment = -1;
    }

    logger.info(`Updating ${entityId} by adding ${increment} to like count`);
    try {
      if (entityId) {
        // Query the current social proof data
        const getResult = await appsyncClient.graphql({
          query: getSocialProofQuery,
          variables: { entityId }
        });
        logger.info(`Social proof query result: ${JSON.stringify(getResult)}`);

        // Assert that response is of graphql result type and not graphql subscription type
        if (!('data' in getResult)) {
          continue;
        }

        if ('errors' in getResult && getResult.errors?.length) {
          throw getResult.errors;
        }

        const socialProof: SocialProofSelectedSet | null =
          getResult.data.getSocialProof;

        if (!socialProof) {
          logger.info(
            `Creating new social proof with likesCount = ${increment}`
          );
          // Create new social proof if it doesn't exist
          const createResult = await appsyncClient.graphql({
            query: createSocialProofMutation,
            variables: {
              input: { entityId, likesCount: increment }
            }
          });
          if ('errors' in createResult && createResult.errors?.length) {
            throw createResult.errors;
          }
        } else {
          const newVersion = (socialProof.version ?? 0) + 1;
          const newCount = (socialProof.likesCount ?? 0) + increment;
          logger.info(
            `Updating social proof with ${socialProof.version} with likesCount ${socialProof.likesCount} to version ${newVersion} with likesCount ${newCount}`
          );
          // Update existing social proof via application level transaction
          // Select entry with previous option and increment version
          // Update fails if the version was updated in the meanwhile
          const updateResult = await appsyncClient.graphql({
            query: updateSocialProofMutation,
            variables: {
              condition: {
                version: {
                  eq: socialProof.version
                }
              },
              input: {
                entityId,
                likesCount: newCount,
                version: newVersion
              }
            }
          });

          if ('errors' in updateResult && updateResult.errors?.length) {
            throw updateResult.errors;
          }
        }
      }
    } catch (e) {
      logger.error(
        `Could not update like count for entity ID ${entityId} due to error: ${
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
