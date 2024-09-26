import { useGraphqlClient } from '@/libs/amplify/client';
import { GraphqlClient } from '@/libs/amplify/types';
import type { DefaultError } from '@tanstack/query-core';
import { useQuery, UseSuspenseQueryOptions } from '@tanstack/react-query';
import {
  getDashboardProgressQueryKey,
  getDashboardCardQueryKey,
  GetDashboardCardQueryKey,
  GetDashboardProgressQueryKey
} from './query-options';
import {
  DashboardProgress,
  DashboardCard,
  dashboardCardSelectionSet
} from './types';

export function getDashboardCardQuery(
  graphqlClient: GraphqlClient,
  date: string
): UseSuspenseQueryOptions<
  DashboardCard | null,
  DefaultError,
  DashboardCard | null,
  GetDashboardCardQueryKey
> {
  const queryKey = getDashboardCardQueryKey(date);
  return {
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
  };
}

export function getDashboardProgressQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  date: string
): UseSuspenseQueryOptions<
  DashboardProgress | null,
  DefaultError,
  DashboardProgress | null,
  GetDashboardProgressQueryKey
> {
  const queryKey = getDashboardProgressQueryKey(date);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return null;
      }
      const { data, errors } = await graphqlClient.models.DashboardProgress.get(
        { date, owner }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as DashboardProgress;
    }
  };
}
