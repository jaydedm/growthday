import { env } from '$amplify/env/get-recommendations';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { appsyncClient } from '../../utils/appsync-client';
import { HasNewFeedItemsArgs, HasNewFeedItemsResponse } from './types';

const logger = new Logger({
  serviceName: 'HasNewFeedItems',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler = async (
  event: any
): Promise<HasNewFeedItemsResponse | null | undefined> => {
  try {
    logger.debug('Processing event: ', JSON.stringify(event));

    const { since } = event.args as HasNewFeedItemsArgs;
    const numItems = since ? await listCommentByType(since) : 0;
    return { numItems };
  } catch (error) {
    logger.error('Error in Lambda handler execution:', error as Error);
    throw error;
  }
};

/**
 * Fetches the total count of comments created after a specific date.
 * This function makes multiple paginated requests using the nextToken
 * provided by the GraphQL API until all comments are retrieved.
 *
 * @param {string} createdDate - The date string to filter comments created after this date (ISO 8601 format).
 * @returns {Promise<number>} - A promise that resolves to the total number of comments fetched.
 * @throws Will throw an error if the GraphQL API request fails.
 */
async function listCommentByType(createdDate: string): Promise<number> {
  let totalItemsCount = 0;
  let nextToken: string | null = null;

  try {
    do {
      const result = (await appsyncClient.graphql({
        query: listCommentByTypeQuery,
        variables: { gt: createdDate, nextToken }
      })) as GraphQLResult<any>;

      logger.debug('listComments result: ', JSON.stringify(result));
      const { data } = result;
      totalItemsCount += data.listCommentByType.items.length;
      nextToken = data.listCommentByType.nextToken;
    } while (nextToken);

    return totalItemsCount;
  } catch (error) {
    console.error('Error fetching comments:', error);
    throw new Error('Failed to fetch comments');
  }
}

const listCommentByTypeQuery = `
query ListCommentByType($gt: String = "", $nextToken: String) {
  listCommentByType(type: COMMENT, sortDirection: ASC, filter: {createdAt: {gt: $gt}}, nextToken: $nextToken) {
    nextToken
    items {
      id
    }
  }
}
`;
