'use client';

import { authStore } from '@/stores/auth-store';

import { useGraphqlClient } from '@/libs/amplify/client';
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  getDashboardProgressQueryKey,
  getDashboardCardQueryKey
} from './query-options';
import {
  DashboardProgress,
  DashboardCard,
  dashboardCardSelectionSet
} from './types';

export function useGetDashboardCard(date: string) {
  const queryKey = getDashboardCardQueryKey(date);
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.DashboardCard.get(
        { date },
        { selectionSet: dashboardCardSelectionSet }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as DashboardCard;
    }
  });
}

export function useGetDashboardProgress(date: string) {
  const userId = authStore.useTracked.userId();
  const queryKey = getDashboardProgressQueryKey(date);
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery({
    queryKey,
    queryFn: async () => {
      // `enabled` is not available in suspense query.
      // Reference: https://github.com/TanStack/query/discussions/6206#discussioncomment-7342889
      if (!userId) {
        // Return null for non-logged in users
        return null;
      }

      const { data, errors } = await graphqlClient.models.DashboardProgress.get(
        { date, owner: userId }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as DashboardProgress;
    }
  });
}
