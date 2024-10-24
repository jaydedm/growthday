'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useQuery } from '@tanstack/react-query';
import {
  getRecentlyPlayedQueryKey,
  getRecentlyPlayedVariables,
  RecentlyPlayedFilterInput
} from './query-options';
import { RecentlyPlayedItem, recentlyPlayedSelectionSet } from './types';

export function useGetRecentlyPlayed(filterInput: RecentlyPlayedFilterInput) {
  const userId = authStore.useTracked.userId();
  const graphqlClient = useGraphqlClient();
  const variables = getRecentlyPlayedVariables(filterInput);
  const queryKey = getRecentlyPlayedQueryKey(filterInput);

  const result = useQuery({
    queryKey,
    queryFn: async () => {
      if (!!userId) {
        throw new Error('User must be signed in!');
      }

      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndEntityId(
          { owner: userId ?? '', entityId: { eq: variables.entityId } },
          {
            selectionSet: recentlyPlayedSelectionSet
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return (data[0] || null) as unknown as RecentlyPlayedItem | null;
    },
    enabled: !!!userId && !!filterInput.entityId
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
