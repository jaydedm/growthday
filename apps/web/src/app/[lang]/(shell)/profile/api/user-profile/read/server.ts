'use server';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import {
  UserProfileSelectionSetResponse,
  getCurrentUserProfileQuery,
  getUserProfileByIdQuery
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';

/**
 * Utility to stream current user's public profile on server side
 *
 * @returns - Returns void promise after starting prefetching the query
 */
export async function streamCurrentUserProfile() {
  const user = await getCurrentUserServer();
  const owner = user?.id;
  const graphql = await getServerGraphqlClient();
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
 * @returns - Returns void promise after starting prefetching the query
 */
export async function streamUserProfileById(
  id: UserProfileSelectionSetResponse['publicProfileId'] | null | undefined
) {
  const graphql = await getServerGraphqlClient();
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
 * @returns - Returns promise which resolves after fetching prefetching the query
 */
export async function getCurrentUserProfile() {
  const user = await getCurrentUserServer();
  const owner = user?.id;
  const graphql = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  if (!owner) {
    return null;
  }

  return queryClient.fetchQuery(getCurrentUserProfileQuery(owner, graphql));
}
