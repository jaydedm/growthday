import { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLResult, SelectionSet } from 'aws-amplify/api';
import type { DynamoDBBatchResponse, DynamoDBStreamEvent } from 'aws-lambda';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { Schema } from '../../data/resource';
import { appsyncClient } from '../utils/appsync-client';
import {
  getFieldId,
  getIncrement,
  updateSocialProof
} from './createStreamHandler';

type CommentSelectionSet = SelectionSet<
  Schema['Comment']['type'],
  ['id', 'likesCount', 'commentsCount', 'version', 'threadId']
>;

type CommentUpdate = Partial<
  Pick<CommentSelectionSet, 'likesCount' | 'commentsCount'>
>;

const logger = new Logger({
  logLevel: 'DEBUG',
  serviceName: 'comments-count-stream-handler'
});
const countField = 'commentsCount';

export async function handler(event: DynamoDBStreamEvent) {
  logger.debug('Processing event', { event });
  const errors: DynamoDBBatchResponse = { batchItemFailures: [] };

  for (const record of event.Records) {
    logger.info('Processing record', {
      eventName: record.eventName,
      eventId: record.eventID
    });

    const parentId = getFieldId(record, 'parentId');
    const parentType = getFieldId(record, 'parentType');

    if (!parentId || !parentType) {
      logger.warn('No parentId or parentType found in record. Skipping.');
      continue;
    }

    const increment = getIncrement(record);
    if (increment === 0) {
      logger.info(
        `No increment needed for record ${record.eventID}. Skipping.`
      );
      continue;
    }

    if (parentType === 'COMMENT') {
      logger.info('Updating COMMENT field', {
        parentId,
        increment,
        countField
      });

      try {
        await updateComment(parentId, logger, (old) => ({
          [countField]: (old?.[countField] ?? 0) + increment
        }));
      } catch (e) {
        logger.error(
          `Could not update ${countField} for entity ID ${parentId} due to error`,
          {
            error:
              e instanceof GraphQLError ? (e as GraphQLError) : (e as Error)
          }
        );
        errors.batchItemFailures.push({
          itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
        });
      }
    } else {
      // If not a comment, update social proof data.
      try {
        await updateSocialProof(parentId, logger, (old) => ({
          [countField]: (old?.[countField] ?? 0) + increment
        }));
      } catch (e) {
        logger.error(
          `Could not update ${countField} for entity ID ${parentId} due to error`,
          {
            error:
              e instanceof GraphQLError ? (e as GraphQLError) : (e as Error)
          }
        );
        errors.batchItemFailures.push({
          itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
        });
      }
    }
  }
  return errors;
}

/**
 * Updates a comment by querying its current state, applying updates, and saving it back.
 * @param id - The ID of the comment to update.
 * @param logger - Logger instance for logging.
 * @param updater - Function that calculates the updated fields based on the current comment state.
 * @returns - A promise that resolves after the comment is updated.
 */
export async function updateComment(
  id: string,
  logger: Logger,
  updater: (old: CommentSelectionSet | null) => CommentUpdate
) {
  try {
    const getResult = (await appsyncClient.graphql({
      query: getCommentQuery,
      variables: { id }
    })) as GraphQLResult<any>;

    logger.debug('Comment query result', { result: getResult });

    if (!getResult.data && getResult?.errors?.length) {
      throw new Error(
        `Failed to fetch comment: ${JSON.stringify(getResult.errors)}`
      );
    }

    const comment: CommentSelectionSet | null = getResult.data.getComment;
    const updatedComment = updater(comment);

    if (comment) {
      await updateExistingComment(id, comment, updatedComment, logger);
    } else {
      logger.error(`Unable to retrieve a comment for ${id}`);
    }
  } catch (error) {
    logger.error(`Error updating comment: ${id}`, error as Error);
    throw error;
  }
}

/**
 * Sends a GraphQL mutation to update an existing comment.
 * @param id - The ID of the comment.
 * @param comment - The original comment data.
 * @param updatedComment - The updated fields for the comment (e.g., likesCount, commentsCount).
 * @param logger - Logger instance for logging.
 * @returns - A promise that resolves after the comment is updated.
 */
async function updateExistingComment(
  id: string,
  comment: CommentSelectionSet,
  updatedComment: CommentUpdate,
  logger: Logger
) {
  const newVersion = (comment.version ?? 0) + 1;

  logger.info('Updating comment', { version: newVersion, updatedComment });

  const updateResult = (await appsyncClient.graphql({
    query: updateCommentMutation,
    variables: {
      condition: { version: { eq: comment.version } },
      input: { id, version: newVersion, ...updatedComment }
    }
  })) as GraphQLResult<any>;

  logger.info('Updated comment Response', { response: updateResult });

  if (updateResult?.errors?.length) {
    logger.error('Failed to update Comment', { error: updateResult.errors });
    throw new Error(
      `Failed to update Comment: ${JSON.stringify(updateResult.errors)}`
    );
  }
}

export const getCommentQuery = /* GraphQL */ `
  query GetComment($id: ID!) {
    getComment(id: $id) {
      id
      threadId
      parentId
      content
      likesCount
      commentsCount
      version
      createdAt
      updatedAt
    }
  }
`;

export const updateCommentMutation = /* GraphQL */ `
  mutation UpdateCommentMutation(
    $condition: ModelCommentConditionInput!
    $input: UpdateCommentInput!
  ) {
    updateComment(condition: $condition, input: $input) {
      id
      content
      threadId
      parentId
      parentType
      type
      pinnedState
      version
      owner
      visibility
      likesCount
      commentsCount
      createdAt
      updatedAt
      author {
        displayName
        profileImage {
          height
          url
          cdnId
          width
        }
      }
    }
  }
`;
