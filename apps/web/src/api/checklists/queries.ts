import { GraphqlClient } from '@/libs/amplify/types';
import {
  getChecklistQueryKey,
  listDailyRecurringChecklistItemsQueryKey
} from './query-keys';
import { getChecklist } from './get-checklist';
import { listDailyRecurringChecklistItems } from './list-daily-recurring-checklist-items';

/**
 * A react query object that can be used with both server and client requests,
 * for fetching a checklist.
 */
export function getChecklistQuery(
  graphqlClient: GraphqlClient,
  userId: string,
  date: string
) {
  const queryKey = getChecklistQueryKey(userId, date);
  return {
    queryKey,
    queryFn: async () => {
      if (!userId) return null;
      return await getChecklist(graphqlClient, userId, date);
    }
  };
}

/**
 * A react query object that can be used with both server and client requests,
 * for fetching daily recurring checklist items.
 */
export function listDailyRecurringChecklistItemsQuery(
  graphqlClient: GraphqlClient,
  userId: string
) {
  const queryKey = listDailyRecurringChecklistItemsQueryKey(userId);
  return {
    queryKey,
    queryFn: async () => {
      if (!userId) return [];
      return await listDailyRecurringChecklistItems(graphqlClient, userId);
    }
  };
}
