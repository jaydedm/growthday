import { GraphqlClient } from '@/libs/amplify/types';
import {
  ChecklistChildItem,
  ChecklistItem,
  CombinedChecklistItem,
  ListChecklistItemsResult,
  PopulatedChecklist
} from './types';
import { listChecklistItemsByOwnerAndDateQuery } from './string-queries';
import { mergeAndFilterChecklistItems } from './util';
import { listDailyRecurringChecklistItems } from './list-daily-recurring-checklist-items';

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
  const { data: checklistData, errors: checklistErrors } = await graphqlClient.models.Checklist.get({ owner: userId, date });

  console.log('getChecklist.checklistData: ', checklistData);

  if (checklistErrors?.length) {
    throw checklistErrors;
  }
  if (!checklistData) {
    return null;
  };

  let keepFetchingChecklistItems = true;
  let checklistItems: ChecklistItem[] = [];
  let nextToken: string | null;

  while (keepFetchingChecklistItems) {
    const response = await graphqlClient.graphql({
      query: listChecklistItemsByOwnerAndDateQuery(),
      variables: { date, owner: userId }
    }) as ListChecklistItemsResult;

    if (response.errors) {
      throw response.errors;
    }

    checklistItems = [...checklistItems, ...response.data.listChecklistItemByOwnerAndDate.items];
    nextToken = response.data.listChecklistItemByOwnerAndDate.nextToken;
    if (!nextToken) {
      keepFetchingChecklistItems = false;
    }
  }

  const dailyRecurringChecklistItems = await listDailyRecurringChecklistItems(graphqlClient, userId);

  const populatedChecklistItems: CombinedChecklistItem[] = (checklistData.items || []).map(childItem => {
    const checklistItem = checklistItems.find(item => item?.id === childItem?.itemId);
    const dailyChecklistItem = dailyRecurringChecklistItems.find(item => item?.id === childItem?.itemId);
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
      console.log('miss: ', childItem)
      return null;
    }
  })
  .filter(item => item !== null);

  console.log('populatedChecklistItems: ', populatedChecklistItems)

  // const newChecklistItems = mergeAndFilterChecklistItems(
  //   checklistData.items as ChecklistChildItem[],
  //   date,
  //   checklistItems,
  //   dailyRecurringChecklistItems || []
  // );

  const newChecklist = { ...checklistData, items: populatedChecklistItems };

  console.log('getChecklist.newChecklist: ', newChecklist);

  // return newChecklist as PopulatedChecklist;
  return newChecklist as PopulatedChecklist;
}