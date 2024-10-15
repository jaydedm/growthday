'use server';
import {
  UserProfileSelectionSetResponse,
  getCurrentUserProfileQuery,
  getUserProfileByIdQuery
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import type { Schema } from '@/schema';
import { V6Client } from '@aws-amplify/api-graphql';
import { Session } from 'next-auth';
import { auth } from '@/auth';

/**
 * Utility to stream current user's public profile on server side
 *
 * @param [externalGraphqlClient] - Optional external GraphQL client.
 * If provided, this client will be used instead of creating a new one. This allows for
 * reuse of the client across multiple queries, improving performance.
 *
 * @param [externalSession] - Optional external session.
 * If provided, this session will be used instead of fetching a new one. This enables
 * reuse of the session across multiple function calls, avoiding redundant auth()
 * operations and ensuring consistent session state across queries.
 *
 * @returns - Returns void promise after starting prefetching the query
 */
export async function streamCurrentUserProfile(
  externalGraphqlClient?: V6Client<Schema>,
  externalSession?: Session | null
) {
  const session = externalSession || (await auth());
  const owner = session?.user.sub;
  const graphql = externalGraphqlClient || (await getServerGraphqlClient());
  const queryClient = getServerQueryClient();

  if (!owner) {
    return null;
  }

  // Do not wait for prefetch to resolve
  queryClient.prefetchQuery(getCurrentUserProfileQuery(owner, graphql));
}

/**
 * Utility to stream user's public profile by public profile ID on server side
 *
 * @param id - The public profile ID of the user
 *
 * @param [externalGraphqlClient] - Optional external GraphQL client.
 * If provided, this client will be used instead of creating a new one. This allows for
 * reuse of the client across multiple queries, improving performance.
 *
 * @returns - Returns void promise after starting prefetching the query
 */
export async function streamUserProfileById(
  id: UserProfileSelectionSetResponse['publicProfileId'] | null | undefined,
  externalGraphqlClient?: V6Client<Schema>
) {
  const graphql = externalGraphqlClient || (await getServerGraphqlClient());
  const queryClient = getServerQueryClient();

  if (!id) {
    return null;
  }

  // Do not wait for prefetch to resolve
  queryClient.prefetchQuery(getUserProfileByIdQuery(id, graphql));
}

/**
 * Utility to fetch current user's public profile on server side
 *
 * @param [externalGraphqlClient] - Optional external GraphQL client.
 * If provided, this client will be used instead of creating a new one. This allows for
 * reuse of the client across multiple queries, improving performance.
 *
 * @param [externalSession] - Optional external session.
 * If provided, this session will be used instead of fetching a new one. This enables
 * reuse of the session across multiple function calls, avoiding redundant auth()
 * operations and ensuring consistent session state across queries.
 *
 * @returns - Returns promise which resolves after fetching prefetching the query
 */
export async function getCurrentUserProfile(
  externalGraphqlClient?: V6Client<Schema>,
  externalSession?: Session | null
) {
  const session = externalSession || (await auth());
  const owner = session?.user.sub;
  const graphql = externalGraphqlClient || (await getServerGraphqlClient());
  const queryClient = getServerQueryClient();

  if (!owner) {
    return null;
  }

  return queryClient.fetchQuery(getCurrentUserProfileQuery(owner, graphql));
}
