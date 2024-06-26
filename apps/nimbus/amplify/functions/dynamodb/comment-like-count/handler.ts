import type { DynamoDBBatchResponse, DynamoDBStreamHandler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { appsyncClient } from './appsync-client';
import { getCommentQuery, updateCommentMutation } from './graphql';
import { CommentSelectedSet } from './types';

// Initialize the logger with a specific log level and service name
const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'comment-likes-count-stream-handler'
});

/**
 * Handler for processing DynamoDB stream events and updating comment likes count data.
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

    let commentId = null;
    let increment = 0;

    // Determine if the record is an INSERT or REMOVE event
    // Extract entity ID and increment addition to the existing count
    if (record.eventName === 'INSERT') {
      const newImage = record.dynamodb?.NewImage;
      logger.info(
        `Insert operation with new Image: ${JSON.stringify(newImage)}`
      );
      commentId = newImage?.commentId?.S;
      increment = 1;
    } else if (record.eventName === 'REMOVE') {
      const oldImage = record.dynamodb?.OldImage;
      logger.info(
        `Delete operation with old Image: ${JSON.stringify(oldImage)}`
      );
      commentId = oldImage?.commentId?.S;
      increment = -1;
    }

    logger.info(
      `Updating ${commentId} by adding ${increment} to comment likes count`
    );
    try {
      if (commentId) {
        // Query the current comment data
        const getResult = await appsyncClient.graphql({
          query: getCommentQuery,
          variables: { commentId }
        });
        logger.info(`Comment query result: ${JSON.stringify(getResult)}`);

        // Assert that response is of graphql result type and not graphql subscription type
        if (!('data' in getResult)) {
          continue;
        }

        if ('errors' in getResult && getResult.errors?.length) {
          throw getResult.errors;
        }

        const comment: CommentSelectedSet | null = getResult.data.getComment;

        if (comment) {
          const newVersion = (comment.version ?? 0) + 1;
          const newCount = (comment.likesCount ?? 0) + increment;
          logger.info(
            `Updating comment with version ${comment.version} with likesCount ${comment.likesCount} to version ${newVersion} with likesCount ${newCount}`
          );
          // Update likes count via application level transaction
          // Select entry with previous option and increment version
          // Update fails if the version was updated in the meanwhile
          const updateResult = await appsyncClient.graphql({
            query: updateCommentMutation,
            variables: {
              condition: {
                version: {
                  eq: comment.version
                }
              },
              input: {
                id: commentId,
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
        `Could not update likes count for comment ID ${commentId} due to error: ${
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
