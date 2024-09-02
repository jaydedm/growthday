'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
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

export async function getDashboardCard(date: string) {
  const queryKey = getDashboardCardQueryKey(date);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  await queryClient.prefetchQuery({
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

export async function getDashboardProgress(date: string) {
  const user = await getCurrentUserServer();

  if (!user?.id) return null;

  const queryKey = getDashboardProgressQueryKey(date);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  await queryClient.prefetchQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.DashboardProgress.get(
        { date, owner: user.id }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as DashboardProgress;
    }
  });
}
