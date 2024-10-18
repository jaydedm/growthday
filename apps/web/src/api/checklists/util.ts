import {
  ChecklistChildItem,
  ChecklistItem,
  CombinedChecklistItem,
  PopulatedChecklist
} from './types';
import { authStore } from '@/stores/auth-store';
import { checklistStore } from '@/stores/checklist-store';
import {
  CHECKLIST_ACTIVE_MIN,
  CHECKLIST_COMPLETE_MIN
} from '@/app/[lang]/(shell)/checklists/constants';
import { checklistCelebrationDialogStore } from '@/stores/checklist-celebration-dialog-store';

/**
 * Merge and filter the results of the selected date checklist.items with the results of listChecklistItemsByOwnerAndDateQuery.
 */
export function mergeAndFilterChecklistItems(
  items: ChecklistChildItem[],
  date: string,
  checklistItems: ChecklistItem[],
  dailyRecurringChecklistItems: ChecklistItem[]
) {
  
  let newChecklistItems: CombinedChecklistItem[] = [];
  for (const childItem of items) {
    for (const checklistItem of checklistItems) {
      if (childItem?.itemId === checklistItem.id) {
        const newCombinedChecklistItem = {
          ...checklistItem,
          completed: childItem.completed,
          deleted: childItem.deleted,
          order: childItem.order
        } as CombinedChecklistItem;
        newChecklistItems.push(newCombinedChecklistItem);
      }
    }
    for (const checklistItem of dailyRecurringChecklistItems || []) {
      if (childItem?.itemId === checklistItem.id) {
        const newCombinedChecklistItem = {
          ...checklistItem,
          completed: childItem.completed,
          deleted: childItem.deleted,
          order: childItem.order
        } as CombinedChecklistItem;
        const isDuplicate = newChecklistItems.find(item => item.id === checklistItem.id);
        if (!isDuplicate) {
          newChecklistItems.push(newCombinedChecklistItem);
        }
      }
    }
  }
  return newChecklistItems;
}

export function checklistIsActive(checklist: PopulatedChecklist) {
  let completedCount = 0;
  for (const checklistItem of checklist.items) {
    if (checklistItem.completed && !checklistItem.deleted) {
      completedCount++;
    }
  }
  return completedCount >= CHECKLIST_ACTIVE_MIN;
}

export function checklistIsCompleted(checklist: PopulatedChecklist) {
  let completedCount = 0;
  for (const checklistItem of checklist.items) {
    if (checklistItem.completed && !checklistItem.deleted) {
      completedCount++;
    }
  }
  return completedCount >= CHECKLIST_COMPLETE_MIN;
}


/* transform functions */

export function transformCombinedChecklistItemToChildItem(checklistItem: CombinedChecklistItem) {
  return {
    itemId: checklistItem.id,
    completed: checklistItem.completed,
    deleted: checklistItem.deleted,
    order: checklistItem.order
  } as ChecklistChildItem;
}

export function transformCombinedChecklistItemsToChildItems(checklistItems: CombinedChecklistItem[]) {
  const childItems: ChecklistChildItem[] = [];
  for (const checklistItem of checklistItems) {
    const childItem = transformCombinedChecklistItemToChildItem(checklistItem);
    childItems.push(childItem);
  }
  return childItems;
}

export function transformCombinedChecklistItemToChecklistItem(checklistItem: CombinedChecklistItem) {
  return {
    id: checklistItem.id,
    date: checklistItem.date,
    owner: checklistItem.owner,
    title: checklistItem.title,
    frequency: checklistItem.frequency,
    endDate: checklistItem.endDate,
    weekday: checklistItem.weekday
  };
}

export function transformCombinedChecklistItemsToChecklistItems(checklistItems: CombinedChecklistItem[]) {
  const transformedChecklistItems: ChecklistItem[] = [];
  for (const checklistItem of checklistItems) {
    const transformedChecklistItem = transformCombinedChecklistItemToChecklistItem(checklistItem);
    transformedChecklistItems.push(transformedChecklistItem);
  }
  return transformedChecklistItems;
}

export function transformChecklistItemsToChecklistChildItems(checklistItems: ChecklistItem[]) {
  const childItems: ChecklistChildItem[] = [];
  for (const checklistItem of checklistItems) {
    const childItem: ChecklistChildItem = {
      itemId: checklistItem.id,
      completed: false,
      deleted: false,
      order: 1
    };
    childItems.push(childItem);
  }
  return childItems;
}

export function transformUpdatesToNewChecklist(
  creates: CombinedChecklistItem[],
  updates: CombinedChecklistItem[],
  checklist: PopulatedChecklist | null,
) {
  // update the checklist.items array
  let updatedChecklistItems: CombinedChecklistItem[] = [];
  for (const checklistItem of checklist?.items || []) {
    let updateExists;
    let update;
    for (const updatedChecklistItem of updates) {
      if (updatedChecklistItem.id === checklistItem.id) {
        updateExists = true;
        update = updatedChecklistItem;
        break;
      }
    }
    if (updateExists && update) {
      updatedChecklistItems.push(update);
    } else {
      updatedChecklistItems.push(checklistItem);
    }
  }
  for (const update of updates) {
    if (update.deleted) {
      updatedChecklistItems.push(update);
    }
  }
  // add new checklist items
  for (const checklistItem of creates) {
    updatedChecklistItems.push(checklistItem);
  }
  if (checklist) {
    let updatedChecklist = {
      ...checklist,
      items: updatedChecklistItems
    } as PopulatedChecklist;
    updatedChecklist.started = checklistIsActive(updatedChecklist);
    updatedChecklist.completed = checklist.completed ? true : checklistIsCompleted(updatedChecklist);
    const firstTimeCompleted = !checklist.completed && checklistIsCompleted(updatedChecklist);
    if (firstTimeCompleted) {
      checklistCelebrationDialogStore.set.isOpen(true);
    }
    return updatedChecklist;
  } else {
    const userId = authStore.get.userId();
    const selectedDate = checklistStore.get.selectedDate();
    let newChecklist = {
      date: selectedDate,
      owner: userId,
      items: updatedChecklistItems,
      started: false,
      completed: false
    } as PopulatedChecklist;
    newChecklist.started = checklistIsActive(newChecklist);
    newChecklist.completed = checklistIsCompleted(newChecklist);
    if (checklistIsCompleted(newChecklist)) {
      checklistCelebrationDialogStore.set.isOpen(true);
    }
    return newChecklist;
  }
}
