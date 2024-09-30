'use client';

import { useMemo, useEffect } from 'react';
import { useLingui } from '@lingui/react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { v4 } from 'uuid';
import { CombinedChecklistItem, ChecklistChildItem, ChecklistItem, Checklist } from './types';
import { ChecklistDialogOption } from '@/app/[lang]/(shell)/checklists/types';
import { authStore } from '@/stores/auth-store';
import { checklistStore } from '@/stores/checklist-store';
import { checklistCelebrationDialogStore } from '@/stores/checklist-celebration-dialog-store';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  useCreateChecklist,
  useGetChecklist,
  useUpdateChecklist
} from '@/api/checklists/use-checklist';
import {
  useCreateChecklistItem,
  useUpdateChecklistItem,
  useListAllChecklistItemsForSelectedDate,
  useListAllDailyRecurringChecklistItems
} from '@/api/checklists/use-checklist-item';
import {
  CHECKLIST_ITEM_ACTIVE_MIN,
  CHECKLIST_ITEM_CELEBRATION_MIN
} from '@/app/[lang]/(shell)/checklists/constants';
import { ItemFrequency, DayOfWeek } from '@/__generated__/API';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * A hook that manages a view model combination of Checklist and Checklist item models.
 */
export function useCombinedChecklistItems(
  date: string = checklistStore.get.selectedDate().format('YYYY-MM-DD')
) {
  const { i18n } = useLingui();
  // use the calendar state store for the currently selected date on the checklist calendar
  const selectedDate = checklistStore.use.selectedDate();

  const { mutateAsync: createChecklist } = useCreateChecklist();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();
  const { mutateAsync: createChecklistItem } = useCreateChecklistItem();
  const { mutateAsync: updateChecklistItem } = useUpdateChecklistItem();

  // fetch the checklist according to the selected calendar date
  const {
    data: checklistData,
    isLoading: checklistLoading
  } = useGetChecklist(date);

  // fetch all non-recurring checklist items for the selected date
  const {
    data: checklistItemsData,
    isLoading: checklistItemsLoading
  } = useListAllChecklistItemsForSelectedDate();

  // fetch all recurring checklist items for the selected date
  const {
    data: dailyChecklistItemsData,
    isLoading: dailyChecklistItemsLoading
  } = useListAllDailyRecurringChecklistItems();

  const isLoading =
    checklistLoading
    || checklistItemsLoading
    || dailyChecklistItemsLoading;


  // combine the results of the checklist and checklist item models into
  // a view model that can be used in the UI components.
  // checklist item stores, the title, date
  // checklist.items array needs to keep the reference of the checklist item id, deleted, completed states
  const data = useMemo(() => {
    checklistStore.set.checklist(checklistData);
    checklistStore.set.selectedDateChecklistItems(checklistItemsData);
    checklistStore.set.dailyRecurringChecklistItems(dailyChecklistItemsData);

    const checklistItems = (checklistItemsData || []);

    const dailyChecklistItems = (dailyChecklistItemsData || [])
      .filter(checklistItem => {
        const validStartRange = selectedDate.isSameOrAfter(dayjs.tz(checklistItem.date), 'day');
        const validEndRange = checklistItem.endDate ? selectedDate.isSameOrBefore(dayjs.tz(checklistItem.endDate), 'day') : true;
        const dateIsValid = validStartRange && validEndRange;
        const duplicate = checklistItems.find(selectedDateChecklistItem => selectedDateChecklistItem.id === checklistItem.id);

        return !duplicate && dateIsValid;
      });

    let combinedData = [...dailyChecklistItems, ...checklistItems]
      .map(checklistItem => ({ ...checklistItem, completed: false, deleted: false }));

    if (checklistData) {
      combinedData = combinedData
        .map(checklistItem => {
          const childItem = checklistData.items.find(childItem => childItem.itemId === checklistItem.id);
          if (childItem) {
            return { ...checklistItem, completed: childItem.completed, deleted: childItem.deleted };
          } else {
            return checklistItem;
          }
        })
        .filter(checklistItem => !checklistItem.deleted);
    }

    const sortedCombinedData = combinedData
      .sort((a, b) => {
        if (a.frequency === b.frequency) {
          return dayjs.tz(a.createdAt).isBefore(dayjs.tz(b.createdAt), 'second') ? -1 : 1;
        }
        return a.frequency === ItemFrequency.DAILY ? -1 : 1;
      }) as CombinedChecklistItem[];

    checklistStore.set.combinedChecklistItems(sortedCombinedData);

    return sortedCombinedData;
  }, [
    checklistData,
    checklistItemsData,
    dailyChecklistItemsData
  ])

  // get the current or a newly created checklist
  const getChecklist = async () => {
    const userId = authStore.get.userId();
    if (userId) {
      if (checklistData) {
        return checklistData;
      } else {
        const newChecklist = await createChecklist({
          date: selectedDate.format('YYYY-MM-DD'),
          owner: userId,
          items: [],
          started: false,
          completed: false
        });
        return newChecklist;
      };
    }
  };

  // adds a new checklist for the currently selected calendar date

  // create a checklist item and add a reference element to the checklist.items array
  const create = async (input: ChecklistItem) => {
    const userId = authStore.get.userId();

    if (userId) {
      let currentChecklist = await getChecklist();

      const newChecklistItem = await createChecklistItem({
        id: input.id,
        owner: userId,
        date: input.date,
        title: input.title,
        frequency: input.frequency as ItemFrequency,
        weekday: input.weekday as DayOfWeek
      });
   
      const newChildItem: ChecklistChildItem = {
        itemId: newChecklistItem.id,
        completed: false,
        deleted: false,
        order: 1
      };
      if (currentChecklist) {
        const updatedChecklist = { ...currentChecklist, items: [...currentChecklist.items, newChildItem] } as Checklist;
        await updateChecklist(updatedChecklist);
      }
      return newChecklistItem;
    }
  }

  // update a checklist items title
  // update a checklist.items array reference to show the checklist item is completed
  // soft delete a checklist item by setting the corresponding checklist.items array element to deleted
  // refactor target
  const update = async (
    input: CombinedChecklistItem,
    softDelete: boolean = false,
  ) => {
    const userId = authStore.get.userId();
    if (userId) {
      let currentChecklist = await getChecklist();

      // check for the need to update the checklist item
      const originalChecklistItem = data?.find(checklistItem => checklistItem.id === input.id);

      if (originalChecklistItem) {
        const checklistItemChanged = softDelete || JSON.stringify(originalChecklistItem) !== JSON.stringify({ ...input, completed: undefined });
        if (checklistItemChanged) {
          const frequencyChanged = originalChecklistItem.frequency !== input.frequency;
          if (frequencyChanged && input.frequency === ItemFrequency.DAILY) {
            snackbarStore.set.create(
              'success',
              i18n.t({
                id: 'checklist-item.recurring-saved',
                message: 'Recurring task saved'
              })
            );
          }
          await updateChecklistItem({
            id: input.id,
            owner: userId,
            date: input.date,
            title: input.title,
            frequency: input.frequency,
            weekday: input.weekday,
            completed: undefined,
            endDate: softDelete ? input.endDate : frequencyChanged && input.frequency === ItemFrequency.NONE ? input.date : undefined
          } as ChecklistItem);
        }
      }

      // check for the need to update the checklist
      const originalChildItem = checklistData?.items.find(childItem => childItem.itemId === input.id);
      // if the checklist item is in the checklist items array
      if (checklistData) {
        let updatedChecklistChildItems: ChecklistChildItem[] | undefined;
        // get count of completed checklist items
        let completedItemCount = (data || [])
          .filter(checklistItem => checklistItem.completed).length;

        if (originalChildItem) {
          // update the checklist item to match the input completed, deleted status
          updatedChecklistChildItems = checklistData.items.map(childItem => {
            if (childItem.itemId === originalChildItem.itemId) {
              return { ...originalChildItem, completed: input.completed, deleted: softDelete };
            }
            return childItem;
          });
          // if the existing status is completed, being changed to incomplete, subtract one from the count
          if (originalChildItem.completed && !input.completed) {
            completedItemCount--;
          }
          // if the existing status is not complete, being changed to incomplete, add one to the count
          if (!originalChildItem.completed && input.completed) {
            completedItemCount++;
          }
        } else {
          // add a new checklist.item to match the input completed, deleted status
          const newChildItem: ChecklistChildItem = {
            itemId: input.id,
            completed: input.completed,
            deleted: softDelete,
            order: 1
          };
          updatedChecklistChildItems = [...checklistData.items, newChildItem];
          // if no checklist.item exists, add one to the count
          completedItemCount++;
        }

        const isActive = completedItemCount >= CHECKLIST_ITEM_ACTIVE_MIN;
        const isCompleted = completedItemCount >= CHECKLIST_ITEM_CELEBRATION_MIN;

        const completedForFirstTime = isCompleted && !checklistData.completed;

        if (completedForFirstTime) {
          checklistCelebrationDialogStore.set.isOpen(true);
          analytics.track('Element Visible', {
            element_id: `checklist-celebration-dialog`,
            parent_id: 'Checklists',
            type: 'MODAL'
          });
        } else if (!completedForFirstTime && isCompleted && input.completed) {
          snackbarStore.set.create(
            'success',
            i18n.t({
              id: 'checklist-item.task-completed',
              message: 'Awesome effort! Task completed!'
            })
          );
        }
        await updateChecklist({
          ...checklistData,
          items: updatedChecklistChildItems,
          started: isActive,
          completed: completedForFirstTime ? true : checklistData.completed
        });

      }
      // if a checklist exists without a checklist item reference
      if (currentChecklist && !originalChildItem) {
        const newChildItem = {
          itemId: input.id,
          completed: input.completed,
          deleted: false,
          order: 1
        }
        let completedItemCount = (data || [])
          .filter(checklistItem => checklistItem.completed).length;

        if (input.completed) {
          completedItemCount++;
        }

        const isActive = completedItemCount >= CHECKLIST_ITEM_ACTIVE_MIN;
        const isCompleted = completedItemCount >= CHECKLIST_ITEM_CELEBRATION_MIN;

        const completedForFirstTime = isCompleted && !currentChecklist.completed;

        if (completedForFirstTime) {
          checklistCelebrationDialogStore.set.isOpen(true);
          analytics.track('Element Visible', {
            element_id: `checklist-celebration-dialog`,
            parent_id: 'Checklists',
            type: 'MODAL'
          });
        } else if (!completedForFirstTime && isCompleted) {
          snackbarStore.set.create(
            'success',
            i18n.t({
              id: 'checklist-item.task-completed',
              message: 'Awesome effort! Task completed!'
            })
          );
        }
        await updateChecklist({
          ...currentChecklist,
          items: [...currentChecklist.items, newChildItem],
          started: isActive,
          completed: completedForFirstTime ? true : currentChecklist.completed
        });
      }
    }
  }

  const updateRecurringChecklistItem = async (item: CombinedChecklistItem, title: string, option: ChecklistDialogOption) => {
    const userId = authStore.get.userId();
    if (userId) {
      let updatedChildItems: ChecklistChildItem[] | undefined;

      if (option === ChecklistDialogOption.SINGLE_INSTANCE) {
        const newChecklistItem = await createChecklistItem({
          id: v4(),
          owner: userId,
          date: selectedDate.format('YYYY-MM-DD'),
          title,
          frequency: ItemFrequency.NONE,
          weekday: DayOfWeek.NONE
        });

        const newChildItem: ChecklistChildItem = {
          itemId: newChecklistItem.id,
          completed: item.completed,
          deleted: false,
          order: 1
        };

        const softDeletedChildItem: ChecklistChildItem = {
          itemId: item.id,
          completed: item.completed,
          deleted: true,
          order: 1
        };

        if (checklistData) {
          const existingChildItem = checklistData.items.find(childItem => childItem.itemId === item.id);
          if (existingChildItem) {
            updatedChildItems = checklistData.items.map(childItem => {
              return childItem.itemId === item.id ? softDeletedChildItem : childItem;
            });
            updatedChildItems.push(newChildItem);
          } else {
            updatedChildItems = [...checklistData.items, softDeletedChildItem, newChildItem];
          }
          const updatedChecklist = { ...checklistData, items: updatedChildItems };
          await updateChecklist(updatedChecklist);
        } else {
          await createChecklist({
            date: selectedDate.format('YYYY-MM-DD'),
            owner: userId,
            items: [
              newChildItem,
              softDeletedChildItem
            ],
            started: false,
            completed: false
          });
        };
      }
      if (option === ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES) {
        const newChecklistItem = await createChecklistItem({
          id: v4(),
          owner: userId,
          date: selectedDate.format('YYYY-MM-DD'),
          title,
          frequency: ItemFrequency.DAILY,
          weekday: DayOfWeek.NONE
        });

        const newChildItem: ChecklistChildItem = {
          itemId: newChecklistItem.id,
          completed: item.completed,
          deleted: false,
          order: 1
        };

        const softDeletedChildItem: ChecklistChildItem = {
          itemId: item.id,
          completed: item.completed,
          deleted: true,
          order: 1
        };
        const updatedChecklistItem = {
          ...item,
          endDate: selectedDate.subtract(1, 'day').format('YYYY-MM-DD'),
          completed: undefined
        } as ChecklistItem;
        await updateChecklistItem(updatedChecklistItem);
        if (checklistData) {
          const existingChildItem = checklistData.items.find(childItem => childItem.itemId === item.id);
          if (existingChildItem) {
            updatedChildItems = checklistData.items.map(childItem => {
              return childItem.itemId === item.id ? softDeletedChildItem : childItem;
            });
            updatedChildItems.push(newChildItem);
          } else {
            updatedChildItems = [...checklistData.items, softDeletedChildItem, newChildItem];
          }
          const updatedChecklist = { ...checklistData, items: updatedChildItems };
          await updateChecklist(updatedChecklist);
        } else {
          await createChecklist({
            date: selectedDate.format('YYYY-MM-DD'),
            owner: userId,
            items: [
              newChildItem,
              softDeletedChildItem
            ],
            started: false,
            completed: false
          });
        };
      }
    }
  }

  const deleteRecurringChecklistItem = async (item: CombinedChecklistItem, option: ChecklistDialogOption) => {
    const userId = authStore.get.userId();
    if (userId) {
      let updatedChildItems: ChecklistChildItem[] | undefined;

      const softDeletedChildItem: ChecklistChildItem = {
        itemId: item.id,
        completed: item.completed,
        deleted: true,
        order: 1
      };

      if (option === ChecklistDialogOption.SINGLE_INSTANCE) {

        // a checklist may or may not be created at this time
        // if this is a recurrence on a date past when the checklist item was created,
        // no checklist may exist yet if this is the first one
        // if this is not the first recurrence or checklist item being deleted for the selected date,
        // a checklist will already exist

        // if a checklist exists
        // a checklist.items array reference for the checklist item to be deleted may or may not be present.
        if (checklistData) {
          const existingChildItem = checklistData.items.find(childItem => childItem.itemId === item.id);
          if (existingChildItem) {
            updatedChildItems = checklistData.items.map(childItem => {
              return childItem.itemId === item.id ? softDeletedChildItem : childItem;
            });
          } else {
            updatedChildItems = [...checklistData.items, softDeletedChildItem];
          }
          const updatedChecklist = { ...checklistData, items: updatedChildItems };
          await updateChecklist(updatedChecklist);
        } else {
          await createChecklist({
            date: selectedDate.format('YYYY-MM-DD'),
            owner: userId,
            completed: false,
            items: [softDeletedChildItem],
            started: false
          })
        }
      }
      if (option === ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES) {
        const updatedChecklistItem = {
          ...item,
          endDate: selectedDate.subtract(1, 'day').format('YYYY-MM-DD'),
          completed: undefined
        } as ChecklistItem;
        await updateChecklistItem(updatedChecklistItem);
        if (checklistData) {
          const existingChildItem = checklistData.items.find(childItem => childItem.itemId === item.id);
          if (existingChildItem) {
            updatedChildItems = checklistData.items.map(childItem => {
              return childItem.itemId === item.id ? softDeletedChildItem : childItem;
            });
          } else {
            updatedChildItems = [...checklistData.items, softDeletedChildItem];
          }
          const updatedChecklist = { ...checklistData, items: updatedChildItems };
          await updateChecklist(updatedChecklist);
        } else {
          await createChecklist({
            date: selectedDate.format('YYYY-MM-DD'),
            owner: userId,
            completed: false,
            items: [softDeletedChildItem],
            started: false
          })
        }
      }
    }
  }

  return {
    checklistData,
    data,
    isLoading,
    create,
    update,
    updateRecurringChecklistItem,
    deleteRecurringChecklistItem
  }

}
