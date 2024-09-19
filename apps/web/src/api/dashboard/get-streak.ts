'use client';

import useStableCallback from '@/hooks/use-stable-callback';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useCallback, useEffect } from 'react';
import { getDashboardStreakQueryKey } from './query-options';
import { DashboardStreak, dashboardStreakSelectionSet } from './types';

export function useOnUpdateDashboardStreak(
  owner: string,
  lastActiveDate: string,
  callback?: (item: DashboardStreak) => void
) {
  const queryClient = useQueryClient();
  const queryKey = getDashboardStreakQueryKey(lastActiveDate);
  const graphqlClient = useGraphqlClient();
  const stableCallback = useStableCallback(callback);

  const onSubscribe = useCallback(
    (streak: DashboardStreak) => {
      queryClient.setQueryData<DashboardStreak[]>(queryKey, (data) => {
        if (data) {
          return produce(data, (draft) => {
            const index = draft.findIndex(
              (draftStreak) => draftStreak.id === streak.id
            );
            if (index > -1) {
              draft[index] = streak;
            } else {
              draft.push(streak);
            }
          });
        }
        return data;
      });
      stableCallback?.(streak);
    },
    [queryClient, queryKey, stableCallback]
  );

  useEffect(() => {
    if (owner) {
      const options = {
        selectionSet: dashboardStreakSelectionSet,
        filter: {
          lastActiveDate: { ge: lastActiveDate }
        }
      };

      const createSubscription =
        graphqlClient.models.DashboardStreak.onCreate(options).subscribe(
          onSubscribe
        );

      const updateSubscription =
        graphqlClient.models.DashboardStreak.onUpdate(options).subscribe(
          onSubscribe
        );

      return () => {
        createSubscription.unsubscribe();
        updateSubscription.unsubscribe();
      };
    }
  }, [graphqlClient, lastActiveDate, owner, onSubscribe]);
}

export function useGetDashboardStreak(owner: string, lastActiveDate: string) {
  const queryKey = getDashboardStreakQueryKey(lastActiveDate);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.DashboardStreak.listDashboardStreakByOwnerAndLastActiveDate(
          {
            owner,
            lastActiveDate: { ge: lastActiveDate }
          },
          {
            sortDirection: 'ASC',
            selectionSet: dashboardStreakSelectionSet
          }
        );
      if (errors?.length) {
        throw errors;
      }
      return data as DashboardStreak[];
    },
    enabled: !!owner
  });
}
