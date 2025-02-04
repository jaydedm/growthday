import { env } from '$amplify/env/get-community-feed';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Tracer } from '@aws-lambda-powertools/tracer';
import { captureLambdaHandler } from '@aws-lambda-powertools/tracer/middleware';
import middy from '@middy/core';
import { GraphQLResult } from 'aws-amplify/api';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Segment, Subsegment } from 'aws-xray-sdk-core';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { appsyncClient } from '../../utils/appsync-client';
import { getUserAttributes } from '../../utils/cognito';
import { assertAuthValidation } from '../../utils/validations';
import { CommunityFeedResponse } from './types';

const logger = new Logger({
  serviceName: 'GetCommunityFeed',
  logLevel: env.LOG_LEVEL as LogLevel
});

const tracer = new Tracer();

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');
const DEFAULT_NUM_RESULTS = 24;

/**
 * Main Lambda handler function to get the community feed.
 *
 * @param {any} event - The event object that contains information about the GraphQL request.
 * @returns {Promise<CommunityFeedResponse>} - Returns a promise that resolves with the community feed response.
 * @throws Will throw an error if an issue occurs during execution.
 */
export const lambdaHandler = async (
  event: any
): Promise<CommunityFeedResponse> => {
  const parentSegment = tracer.getSegment();
  // Annotate the subsegment with the cold start & serviceName
  tracer.annotateColdStart();
  tracer.addServiceNameAnnotation();
  if (!parentSegment) {
    throw new Error('No segment available');
  }

  try {
    const { feedType = 'LATEST' } = event.arguments;
    logger.debug('Processing event with feedType:', feedType);

    if (feedType === 'FYP') {
      return await getForYouPage(event, parentSegment);
    }

    return await getLatestFeed(event, parentSegment);
  } catch (error) {
    logger.error('Error in Lambda handler execution:', {
      error: (error as Error).message
    });
    throw error;
  }
};

// Wrap the handler with middy
export const handler = middy(lambdaHandler).use(captureLambdaHandler(tracer));

/**
 * Fetches the latest community feed based on the event's arguments.
 *
 * @param {any} event - The event object that includes feed arguments like limit and nextToken.
 * @returns {Promise<CommunityFeedResponse>} - The latest feed in a structured response format.
 * @throws Will throw an error if fetching the latest feed fails.
 */
export async function getLatestFeed(
  event: any,
  parentSegment: Segment | Subsegment | undefined
): Promise<CommunityFeedResponse> {
  const { limit = DEFAULT_NUM_RESULTS, nextToken = null } = event.arguments;

  try {
    const response = await listCommentByType(
      limit,
      nextToken === '' ? null : nextToken,
      parentSegment
    );

    const items = await Promise.all(
      response?.data?.listCommentByType?.items.map(async (comment: any) => {
        try {
          const entity = await fetchEntity(comment.parentId, parentSegment);

          logger.debug('entity', entity);

          return {
            authorId: comment?.author?.owner,
            displayName: comment.author.displayName,
            profileImage: {
              cdnId: comment.author?.profileImage?.cdnId,
              height: comment.author?.profileImage?.height,
              url: comment.author?.profileImage?.url,
              width: comment.author?.profileImage?.width
            },
            entityInfo: {
              entityId: entity?.id || comment.parentId,
              entityType: entity?.entityType || comment.parentType,
              images: entity?.images || [],
              rootEntityId: entity?.rootEntityId || '',
              description: entity?.description || '',
              liveState: entity?.liveState || null,
              startTime: entity?.startTime || null,
              duration: entity?.duration || 0,
              title: entity?.title || ''
            },
            commentId: comment.id,
            content: comment?.content,
            isEdited: comment?.isEdited,
            parentId: comment?.parentId,
            parentType: comment?.parentType,
            pinnedState: comment?.pinnedState,
            createdAt: comment?.createdAt,
            likesCount: comment?.likesCount || 0,
            commentsCount: comment?.commentsCount || 0,
            images: comment?.images || []
          };
        } catch (entityError) {
          logger.error('Error fetching entity for comment:', {
            parentId: comment.parentId,
            error: (entityError as Error).message
          });
          return null; // Optionally, handle or filter out problematic items
        }
      })
    );

    return {
      interactionId: '', // TODO: define what we need from interaction logging for each feed for FYP support.
      nextToken: response.data.listCommentByType.nextToken,
      items: items.filter((item) => item !== null) // Remove nulls due to failed entity fetch
    };
  } catch (error) {
    logger.error('Error fetching latest feed:', {
      event: event,
      error: (error as Error).message
    });
    throw new Error('Failed to fetch latest feed');
  }
}

/**
 * Queries the GraphQL API to fetch comments by type.
 *
 * @param {number} limit - The maximum number of results to fetch.
 * @param {string | null} nextToken - The pagination token to fetch the next set of results.
 * @returns {Promise<any>} - A promise that resolves with the GraphQL query result for comments.
 * @throws Will throw an error if the GraphQL query fails.
 */
async function listCommentByType(
  limit: number,
  nextToken: string | null = null,
  parentSegment: Segment | Subsegment | undefined
): Promise<any> {
  try {
    const subsegment = parentSegment?.addNewSubsegment('### listCommentByType');
    if (subsegment) {
      tracer.setSegment(subsegment);
      subsegment.addAnnotation('limit', limit);
    }

    logger.debug(
      `Fetching comments with limit: ${limit}, nextToken: ${nextToken}`
    );

    const result = (await appsyncClient.graphql({
      query: listCommentByTypeQuery,
      variables: { limit, nextToken }
    })) as GraphQLResult<any>;

    logger.debug('Fetched listCommentByType', { result });
    if (parentSegment && subsegment) {
      // Close subsegment (the AWS Lambda one is closed automatically)
      subsegment.close();
      // Set the facade segment as active again
      tracer.setSegment(parentSegment);
    }

    return result;
  } catch (error) {
    tracer.addErrorAsMetadata(error as Error);
    logger.error('Error fetching comments from AppSync:', error as Error);
    throw new Error('Failed to fetch comments');
  }
}

const listCommentByTypeQuery = `
query ListCommentByType ($nextToken: String = null, $limit: Int = 10) {
  listCommentByType(type: COMMENT, sortDirection: DESC, nextToken: $nextToken, limit: $limit) {
    nextToken
    items {
      commentsCount
      content
      createdAt
      id
      isEdited
      likesCount
      owner
      parentId
      parentType
      pinnedState
      threadId
      type
      updatedAt
      version
      visibility
      author {
        owner
        displayName
        profileImage {
          url
          height
          width
          cdnId
        }
      }
      images {
        height
        url
        width
      }
    }
  }
}`;

/**
 * Retrieves an entity using the AppSync client by its unique slugId.
 *
 * @param {string} slugId - The unique identifier (slug ID) of the entity to be fetched.
 * @returns {Promise<any>} - A promise that resolves to the retrieved entity object.
 * @throws Will throw an error if the entity is not found or if the GraphQL query fails.
 */
async function fetchEntity(
  slugId: string,
  parentSegment: Segment | Subsegment | undefined
): Promise<any> {
  try {
    const subsegment = parentSegment?.addNewSubsegment('### fetchEntity');
    if (subsegment) {
      tracer.setSegment(subsegment);
      subsegment.addAnnotation('slugId', slugId);
    }
    logger.debug(`Fetching entity with id: ${slugId}`);

    const result = (await appsyncClient.graphql({
      query: getEntityQuery,
      variables: { id: slugId }
    })) as GraphQLResult<any>;

    if (!result.data?.getEntity) {
      throw new Error(`Entity with id: ${slugId} was not found`);
    }

    if (parentSegment && subsegment) {
      // Close subsegment (the AWS Lambda one is closed automatically)
      subsegment.close();
      // Set the facade segment as active again
      tracer.setSegment(parentSegment);
    }

    return result.data.getEntity;
  } catch (error) {
    tracer.addErrorAsMetadata(error as Error);
    logger.error('Error fetching entity from AppSync:', {
      slugId,
      error: (error as Error).message
    });
    throw error;
  }
}

const getEntityQuery = `
query GetEntity($id: ID!) {
  getEntity(id: $id) {
    images {
      height
      imageType
      url
      width
    }
    id
    entityType
    rootEntityId
    description
    liveState
    startTime
    duration
    title
  }
}`;

/**
 * Fetches the For You Page (FYP) feed, checking for user UUID in identity claims.
 *
 * @param {any} event - The event object containing the user identity and arguments.
 * @returns {Promise<CommunityFeedResponse>} - The FYP response, but currently throws an error since FYP is not supported.
 * @throws Will throw an error if UUID fetching or FYP logic encounters any issue.
 */
export async function getForYouPage(
  event: any,
  parentSegment: Segment | Subsegment | undefined
): Promise<CommunityFeedResponse> {
  try {
    let uuid = event.identity.claims['custom:uuid'];

    if (!uuid) {
      assertAuthValidation(event);
      const { username } = event.identity as AppSyncIdentityCognito;

      logger.debug('Fetching user attributes from Cognito', {
        username,
        userPoolId
      });

      const userAttributes = await getUserAttributes({ userPoolId, username });
      logger.debug('Fetched user attributes:', JSON.stringify(userAttributes));

      uuid = userAttributes['custom:uuid'];
    }

    logger.debug(`Lambda execution started. User UUID: ${uuid}`);

    throw new Error('FYP is not supported');
  } catch (error) {
    logger.error('Error in FYP handler:', {
      error: (error as Error).message
    });
    throw error;
  }
}
