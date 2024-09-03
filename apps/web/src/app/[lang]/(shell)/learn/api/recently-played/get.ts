'use client';

import { RecentlyPlayedItem, recentlyPlayedSelectionSet } from './types';
import {
  getRecentlyPlayedQueryKey,
  RecentlyPlayedFilterInput,
  getRecentlyPlayedVariables
} from './query-options';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery } from '@tanstack/react-query';

export function useGetRecentlyPlayed(filterInput: RecentlyPlayedFilterInput) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const graphqlClient = useGraphqlClient();
  const variables = getRecentlyPlayedVariables(filterInput);
  const queryKey = getRecentlyPlayedQueryKey(filterInput);

  const result = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByEntityId(
          variables,
          {
            selectionSet: recentlyPlayedSelectionSet
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return (data[0] || null) as unknown as RecentlyPlayedItem | null;
    },
    enabled: isSignedIn && !!filterInput.entityId
  });

  const recentPlayed = filterInput.parentEntityId
    ? Array.isArray(result.data?.children)
      ? result.data.children.find(
          (child) => child?.entityId === filterInput.entityId
        )
      : undefined
    : result.data;

  return { ...result, recentPlayed };
}
