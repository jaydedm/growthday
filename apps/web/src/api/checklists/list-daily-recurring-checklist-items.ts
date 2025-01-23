import { GraphqlClient } from '@/libs/amplify/types';
import { ItemFrequency } from '@/__generated__/API';
import {
  ChecklistItem,
  ListDailyRecurringChecklistItemsResult
} from './types';
import { listRecurringChecklistItemsQuery } from './string-queries';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

/**
 * List daily recurring checklist items.
 * @param userId the user id
 * @returns an array of daily recurring checklist items
 */
export async function listDailyRecurringChecklistItems(
  graphqlClient: GraphqlClient,
  userId: string
) {
  let keepFetchingChecklistItems = true;
  let checklistItems: ChecklistItem[] = [];
  let nextToken: string | null;

  while (keepFetchingChecklistItems) {
    const response = await graphqlClient.graphql({
      query: listRecurringChecklistItemsQuery(),
      variables: { owner: userId, frequency: ItemFrequency.DAILY }
    }) as ListDailyRecurringChecklistItemsResult;

    throwGraphqlError(response.errors);

    checklistItems = [...checklistItems, ...response.data.listChecklistItemByOwnerAndFrequencyAndWeekday.items];
    nextToken = response.data.listChecklistItemByOwnerAndFrequencyAndWeekday.nextToken;
    if (!nextToken) {
      keepFetchingChecklistItems = false;
    }
  }

  return checklistItems;
}
