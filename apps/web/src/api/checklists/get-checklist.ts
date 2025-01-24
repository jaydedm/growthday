import { GraphqlClient } from '@/libs/amplify/types';
import {
  ChecklistItem,
  CombinedChecklistItem,
  ListChecklistItemsResult,
  PopulatedChecklist
} from './types';
import { listChecklistItemsByOwnerAndDateQuery } from './string-queries';
import { listDailyRecurringChecklistItems } from './list-daily-recurring-checklist-items';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

/**
 * Get a checklist for the selected date, populated with checklist items.
 * @param date the checklist date
 * @param userId the user id
 * @returns a populated checklist
 */
export async function getChecklist(
  graphqlClient: GraphqlClient,
  userId: string,
  date: string
) {
  const { data: checklistData, errors: checklistErrors } =
    await graphqlClient.models.Checklist.get({ owner: userId, date });

  throwGraphqlError(checklistErrors);
  if (!checklistData) {
    return null;
  }

  let checklistItems: ChecklistItem[] = [];
  let nextToken: string | null = null;

  do {
    const response = (await graphqlClient.graphql({
      query: listChecklistItemsByOwnerAndDateQuery,
      variables: { date, owner: userId, nextToken }
    })) as ListChecklistItemsResult;

    throwGraphqlError(response.errors);

    checklistItems = [
      ...checklistItems,
      ...response.data.listChecklistItemByOwnerAndDate.items
    ];
    nextToken = response.data.listChecklistItemByOwnerAndDate.nextToken;
  } while (nextToken);

  const dailyRecurringChecklistItems = await listDailyRecurringChecklistItems(
    graphqlClient,
    userId
  );

  const populatedChecklistItems: CombinedChecklistItem[] = (
    checklistData.items || []
  )
    .map((childItem) => {
      const checklistItem = checklistItems.find(
        (item) => item?.id === childItem?.itemId
      );
      const dailyChecklistItem = dailyRecurringChecklistItems.find(
        (item) => item?.id === childItem?.itemId
      );
      const source = checklistItem || dailyChecklistItem;
      if (source) {
        const populatedChecklistItem: CombinedChecklistItem = {
          id: source.id,
          owner: source.owner,
          date: source.date,
          title: source.title,
          frequency: source.frequency,
          weekday: source.weekday,
          endDate: source.endDate,
          completed: childItem?.completed || false,
          deleted: childItem?.deleted || false,
          order: childItem?.order || 1
        };
        return populatedChecklistItem;
      } else {
        return null;
      }
    })
    .filter((item) => item !== null);

  const newChecklist = { ...checklistData, items: populatedChecklistItems };

  return newChecklist as PopulatedChecklist;
}
