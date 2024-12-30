import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  getCurrentUserProfileQuery,
  getUserProfileByIdQuery
} from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';

/**
 * Hook to get current user's public profile
 */
export function useGetCurrentUserProfile() {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId();
  const graphql = useGraphqlClient();
  return useQuery(getCurrentUserProfileQuery(owner, graphql));
}

/**
 * Hook to get a user's public profile from publicProfileId
 */
export function useGetUserProfileById(
  publicProfileId: string | null | undefined
) {
  const graphql = useGraphqlClient();
  return useQuery(getUserProfileByIdQuery(publicProfileId, graphql));
}

/**
 * Hook to stream current user's public profile
 */
export function useStreamCurrentUserProfile() {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId();
  const graphql = useGraphqlClient();
  return useSuspenseQuery(getCurrentUserProfileQuery(owner, graphql));
}

/**
 * Hook to stream given user's public profile
 */
export function useStreamUserProfileById(
  publicProfileId: string | null | undefined
) {
  const graphql = useGraphqlClient();
  return useSuspenseQuery(getUserProfileByIdQuery(publicProfileId, graphql));
}
