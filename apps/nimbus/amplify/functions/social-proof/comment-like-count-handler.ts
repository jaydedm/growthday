import { Logger } from '@aws-lambda-powertools/logger';
import { SelectionSet } from 'aws-amplify/api';
import type { DynamoDBBatchResponse, DynamoDBStreamEvent } from 'aws-lambda';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { Schema } from '../../data/resource';
import { updateComment } from './comment-count-handler';
import { getFieldId, getIncrement } from './createStreamHandler';

type CommentSelectionSet = SelectionSet<
  Schema['Comment']['type'],
  ['id', 'likesCount', 'commentsCount', 'version']
>;

type CommentUpdate = Partial<
  Pick<CommentSelectionSet, 'likesCount' | 'commentsCount'>
>;

const logger = new Logger({
  logLevel: 'DEBUG',
  serviceName: 'comments-like-stream-handler'
});
const countField = 'likesCount';

export async function handler(event: DynamoDBStreamEvent) {
  logger.debug('Processing event', { event });
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

  for (const record of event.Records) {
    logger.info('Processing record', {
      eventName: record.eventName,
      eventId: record.eventID
    });

    const commentId = getFieldId(record, 'commentId');

    if (!commentId) {
      logger.warn('No commentId found in record. Skipping.');
      continue;
    }

    const increment = getIncrement(record);
    if (increment === 0) {
      logger.info(
        `No increment needed for record ${record.eventID}. Skipping.`
      );
      continue;
    }

    logger.info('Updating COMMENT field', {
      commentId,
      increment,
      countField
    });

    try {
      await updateComment(commentId, logger, (old) => ({
        [countField]: (old?.[countField] ?? 0) + increment
      }));
    } catch (e) {
      logger.error(
        `Could not update ${countField} for entity ID ${commentId} due to error`,
        {
          error: e instanceof GraphQLError ? (e as GraphQLError) : (e as Error)
        }
      );
      errors.batchItemFailures.push({
        itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
      });
    }
  }
  return errors;
}
