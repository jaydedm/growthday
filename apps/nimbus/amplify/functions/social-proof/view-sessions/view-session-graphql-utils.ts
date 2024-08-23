import { GraphQLResult } from 'aws-amplify/api';
import { appsyncClient } from '../../utils/appsync-client';
import {
  listActiveViewSessions,
  listNextActiveSession,
  deleteActiveViewSession
} from '../graphql';

/**
 * Lists active view sessions updated before a specified time.
 * @param {string} before - The ISO timestamp to filter sessions.
 * @param {string | null} nextToken - The pagination token for the next page.
 * @returns {Promise<GraphQLResult<any>>} The result of the GraphQL query.
 */
export async function fetchActiveViewSessions(
  before: string,
  nextToken: string | null
): Promise<GraphQLResult<any>> {
  return (await appsyncClient.graphql({
    query: listActiveViewSessions,
    variables: {
      before,
      nextToken
    }
  })) as GraphQLResult<any>;
}

/**
 * Deletes an active view session by its ID.
 * @param {string} id - The ID of the session to delete.
 * @returns {Promise<GraphQLResult<any>>} The result of the GraphQL mutation.
 */
export async function deleteSessionById(
  id: string
): Promise<GraphQLResult<any>> {
  return (await appsyncClient.graphql({
    query: deleteActiveViewSession,
    variables: {
      id
    }
  })) as GraphQLResult<any>;
}

/**
 * Lists the next active session.
 * @returns {Promise<GraphQLResult<any>>} The result of the GraphQL query.
 */
export async function fetchNextActiveSession(): Promise<GraphQLResult<any>> {
  return (await appsyncClient.graphql({
    query: listNextActiveSession
  })) as GraphQLResult<any>;
}
