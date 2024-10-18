import { GraphqlClient } from '@/libs/amplify/types';
import {
  ChecklistItem,
  CombinedChecklistItem,
  PopulatedChecklist
} from './types';
import {
  transformCombinedChecklistItemsToChildItems,
  transformCombinedChecklistItemsToChecklistItems,
  transformChecklistItemsToChecklistChildItems,
  mergeAndFilterChecklistItems
} from './util';
import { DayOfWeek, ItemFrequency, CreateChecklistItemInput } from '@/__generated__/API';

/**
 * Update a checklist.
 * @param graphqlClient a server or client graphql client
 * @param input the populated checklist
 * @param updates combined checklist items to be updated on both checklist and checklist item 
 * @returns an object with references to the created checklist and checklist items
 */
export async function updateChecklist(
  graphqlClient: GraphqlClient,
  input: PopulatedChecklist,
  creates: CombinedChecklistItem[],
  updates: CombinedChecklistItem[]
) {

  // create each checklist item from the creates array
  const checklistItemsToCreate = transformCombinedChecklistItemsToChecklistItems(creates);
  const checklistItems: ChecklistItem[] = [];
  for (const checklistItem of checklistItemsToCreate) {
    const newItemToCreate = {
      id: checklistItem.id,
      title: checklistItem.title,
      date: checklistItem.date,
      owner: input.owner,
      frequency: checklistItem.frequency as ItemFrequency,
      weekday: checklistItem.weekday as DayOfWeek
    };

    const { data: checklistItemData, errors: checklistItemErrors } = await graphqlClient.models.ChecklistItem.create(newItemToCreate);

    if (checklistItemErrors?.length) {
      throw checklistItemErrors;
    } else if (checklistItemData){
      checklistItems.push({
        ...checklistItemData,
        frequency: checklistItemData.frequency as ItemFrequency,
        weekday: checklistItemData.weekday as DayOfWeek,
        endDate: checklistItemData.endDate as string | undefined
      });
    }
  }

  // update each checklist item from updates array
  const checklistItemsToUpdate = transformCombinedChecklistItemsToChecklistItems(updates);

  for (const update of checklistItemsToUpdate) {
    const updatedChecklistItem = {
      id: update.id,
      title: update.title,
      frequency: update.frequency,
      endDate: update.endDate ? update.endDate : undefined,
      weekday: update.weekday
    };

    const { data: checklistItemData, errors: checklistItemErrors } = await graphqlClient.models.ChecklistItem.update(updatedChecklistItem);
    
    if (checklistItemErrors?.length) {
      throw checklistItemErrors;
    } else if (checklistItemData){
      checklistItems.push({
        ...checklistItemData,
        frequency: checklistItemData.frequency as ItemFrequency,
        weekday: checklistItemData.weekday as DayOfWeek,
        endDate: checklistItemData.endDate as string | undefined
      });
    }
  }

  const transformedChildItems = transformCombinedChecklistItemsToChildItems(input.items);
  const transformedChecklist = {
    ...input,
    items: transformedChildItems
  };

  const { data: checklistData, errors: checklistErrors } = await graphqlClient.models.Checklist.update(transformedChecklist);

  if (checklistErrors?.length) {
    throw checklistErrors;
  }

  // convert results back to populated checklist
  const tranformedNewChildItems = transformChecklistItemsToChecklistChildItems(checklistItems);
  const newChecklistChildItems = mergeAndFilterChecklistItems(tranformedNewChildItems, input.date, checklistItems, []);
  if (checklistData) {
    const updatedChecklist: PopulatedChecklist = {
      ...checklistData,
      date: checklistData.date,
      started: checklistData.started as boolean,
      completed: checklistData.started as boolean,
      items: newChecklistChildItems
    }
    return updatedChecklist;
  } else {
    return null;
  }
}
