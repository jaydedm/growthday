'use server';

import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  getDashboardCardQueryKey,
  getDashboardProgressQueryKey
} from './query-options';

import {
  DashboardCard,
  DashboardProgress,
  dashboardCardSelectionSet
} from './types';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export async function getDashboardCard(date: string) {
  const queryKey = getDashboardCardQueryKey(date);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.DashboardCard.get(
        { date },
        { selectionSet: dashboardCardSelectionSet }
      );
      throwGraphqlError(errors);
      return data as DashboardCard;
    }
  });
}

export async function getDashboardProgress(owner: string, date: string) {
  if (!owner) return;

  const queryKey = getDashboardProgressQueryKey(owner, date);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.DashboardProgress.get(
        { date, owner }
      );
      throwGraphqlError(errors);
      return data as DashboardProgress;
    }
  });
}
