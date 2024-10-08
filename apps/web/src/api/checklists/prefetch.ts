'use server'

import { GraphqlClient } from '@/libs/amplify/types';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  getChecklistQuery,
  listDailyRecurringChecklistItemsQuery
} from './queries';

/**
 * Prefetches a checklist on the server.
 */
export async function prefetchChecklist(
  graphqlClient: GraphqlClient,
  userId: string,
  date: string
) {
  const queryClient = getServerQueryClient();
  return await queryClient.prefetchQuery(
    getChecklistQuery(graphqlClient, userId, date)
  );
}

/**
 * Prefetches daily recurring checklist items on the server.
 */
export async function prefetchDailyRecurringChecklistItems(
  graphqlClient: GraphqlClient,
  userId: string
) {
  const queryClient = getServerQueryClient();
  return await queryClient.prefetchQuery(
    listDailyRecurringChecklistItemsQuery(graphqlClient, userId)
  );
}
