'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery } from '@tanstack/react-query';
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

  return useQuery({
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

export function useGetDashboardProgress(owner: string, date: string) {
  const queryKey = getDashboardProgressQueryKey(date);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.DashboardProgress.get(
        { date, owner }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as DashboardProgress;
    },
    enabled: !!owner
  });
}
