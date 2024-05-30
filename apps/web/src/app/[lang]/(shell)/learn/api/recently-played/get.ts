'use client';

import { RecentlyPlayedItem } from './types';
import {
  getRecentlyPlayedQueryKey,
  RecentlyPlayedFilterInput,
  getRecentlyPlayedVariables,
} from './query-options';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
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
          variables
        );

      if (errors?.length) {
        throw errors;
      }

      return (data[0] || null) as RecentlyPlayedItem | null;
    },
    enabled: isSignedIn,
  });

  const recentPlayed = filterInput.parentEntityId
    ? result.data?.children.find(
        (child) => child?.entityId === filterInput.entityId
      )
    : result.data;

  return { ...result, recentPlayed };
}
