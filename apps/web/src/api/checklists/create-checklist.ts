import { GraphqlClient } from '@/libs/amplify/types';
import {
  Checklist,
  ChecklistChildItem,
  ChecklistItem,
  CombinedChecklistItem,
  PopulatedChecklist
} from './types';

/**
 * Create a checklist.
 * @param graphqlClient a server or client graphql client
 * @param input the populated checklist
 * @returns an object with references to the created checklist and checklist items
 */
export async function createChecklist(
  graphqlClient: GraphqlClient,
  input: PopulatedChecklist,
  updates: CombinedChecklistItem[]
) {
  // transform the populated checklist items array into a checklist items array
  const transformedChildItems: ChecklistChildItem[] = input.items.map(checklistItem => {
    return {
      itemId: checklistItem.id,
      completed: checklistItem.completed,
      deleted: checklistItem.deleted,
      order: checklistItem.order
    };
  });

  // add the updates to the checklist items array reference
  for (const checklistItem of updates) {
    const newItem: ChecklistChildItem = {
      itemId: checklistItem.id,
      completed: checklistItem.completed,
      deleted: checklistItem.deleted,
      order: 1
    };
    transformedChildItems.push(newItem);
  }

  // transform the populated checklist into a checklist
  const transformedChecklist: Checklist = {
    date: input.date,
    owner: input.owner,
    started: input.started,
    completed: input.completed,
    items: transformedChildItems
  };

  // create the checklist
  const { data: checklistData, errors: checklistErrors } = await graphqlClient.models.Checklist.create(transformedChecklist);

  console.log('created checklist: ', checklistData)

  if (checklistErrors?.length) {
    throw checklistErrors;
  }

  if (!checklistData) {
    return null;
  }

  // store mutation responses in an array
  const checklistItemMutationResponses: ChecklistItem[] = [];

  // create each checklist item from input checklist items array
  for (const checklistItem of input.items) {
    const newChecklistItem = {
      id: checklistItem.id,
      date: checklistItem.date,
      owner: checklistItem.owner,
      title: checklistItem.title,
      frequency: checklistItem.frequency,
      weekday: checklistItem.weekday,
      endDate: checklistItem.endDate,
    } as ChecklistItem;
    if (checklistItem.date === input.date) {
      // amplify SDK not detecting custom types below, casting to any
      const { data, errors } = await graphqlClient.models.ChecklistItem.create(newChecklistItem as any);
      if (errors) {
        throw errors;
      } else {
        checklistItemMutationResponses.push(data as ChecklistItem);
      }
    } else {
      checklistItemMutationResponses.push(newChecklistItem); 
    }
  }

  // update each checklist item from input updates array
  for (const checklistItem of updates) {
    const updatedChecklistItem = {
      id: checklistItem.id,
      // owner is omitted from update mutations
      date: checklistItem.date,
      title: checklistItem.title,
      frequency: checklistItem.frequency,
      weekday: checklistItem.weekday,
      endDate: checklistItem.endDate
    } as ChecklistItem;
    // amplify SDK not detecting custom types below, casting to any
    const { data, errors } = await graphqlClient.models.ChecklistItem.update(updatedChecklistItem as any);
    if (errors) {
      throw errors;
    } else {
      checklistItemMutationResponses.push(data as ChecklistItem);
    }
  }

  // transform mutation results back to populated checklist items
  const populatedChecklistItems: CombinedChecklistItem[] = checklistItemMutationResponses.map(checklistItem => {
    const checklistItemFromUpdates = updates.find(item => item.id === checklistItem.id);
    const checklistItemFromInput = input.items.find(item => item.id === checklistItem.id);
    const source = checklistItemFromUpdates || checklistItemFromInput;
    if (source) {
      const populatedChecklistItem: CombinedChecklistItem = {
        id: checklistItem.id,
        owner: checklistItem.owner,
        date: checklistItem.date,
        title: checklistItem.title,
        frequency: checklistItem.frequency,
        weekday: checklistItem.weekday,
        endDate: checklistItem.endDate,
        completed: source?.completed || false,
        deleted: source?.deleted || false,
        order: source?.order || 1 
      };
      return populatedChecklistItem;
    } else {
      console.log('miss: ', checklistItem);
      return null;
    }
  })
  .filter(item => item !== null);

  const newChecklist: PopulatedChecklist = {
    date: checklistData.date,
    owner: checklistData.owner,
    started: checklistData.started as boolean,
    completed: checklistData.completed as boolean,
    items: populatedChecklistItems
  };

  console.log('new checklist returned: ', newChecklist);

  return newChecklist;
}
