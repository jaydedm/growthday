'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import {
  getRecentlyPlayedQueryKey,
  listRecentlyPlayedQueryKey
} from './query-options';
import { RecentlyPlayedItem, recentlyPlayedSelectionSet } from './types';
import { authStore } from '@/stores/auth-store';

export function useListRecentlyPlayeds() {
  const userId = authStore.useTracked.userId();
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  const result = useQuery({
    queryKey: listRecentlyPlayedQueryKey(),
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndLastPlayedAt(
          {
            owner: userId ?? ''
          },
          {
            limit: 48,
            filter: {
              or: [
                {
                  entityType: { eq: 'COURSE' }
                },
                {
                  entityType: { eq: 'REPLAY' }
                }
              ]
            },
            sortDirection: 'DESC',
            selectionSet: recentlyPlayedSelectionSet
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return data as unknown as RecentlyPlayedItem[];
    },
    enabled: !!userId
  });

  useEffect(() => {
    if (result.data) {
      result.data?.forEach((recentlyPlayedItem) => {
        const queryKey = getRecentlyPlayedQueryKey({
          entityId: recentlyPlayedItem.entityId
        });
        queryClient.setQueryData<RecentlyPlayedItem>(
          queryKey,
          recentlyPlayedItem
        );
      });
    }
  }, [queryClient, result.data]);

  return result;
}
