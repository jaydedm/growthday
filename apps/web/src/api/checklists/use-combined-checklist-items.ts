'use client';

import { useMemo } from 'react';
import { useLingui } from '@lingui/react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { v4 } from 'uuid';
import { CombinedChecklistItem, ChecklistChildItem, ChecklistItem, Checklist } from './types';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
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
  date: string = calendarStore.get.selectedDate().format('YYYY-MM-DD')
) {
  const { i18n } = useLingui();
  // use the calendar state store for the currently selected date on the checklist calendar
  const selectedDate = calendarStore.use.selectedDate();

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

    return combinedData
      .sort((a, b) => {
        if (a.frequency === b.frequency) {
          return dayjs.tz(a.createdAt).isBefore(dayjs.tz(b.createdAt), 'second') ? -1 : 1;
        }
        return a.frequency === ItemFrequency.DAILY ? -1 : 1;
      }) as CombinedChecklistItem[];
  }, [
    checklistData,
    checklistLoading,
    checklistItemsData,
    dailyChecklistItemsData
  ])

  // adds a new checklist for the currently selected calendar date
  const addNewChecklist = async () => {
    const userId = authStore.get.userId();
    if (userId) {
      const newChecklist = await createChecklist({
        owner: userId,
        date: selectedDate.format('YYYY-MM-DD'),
        items: [],
        started: false,
        completed: false,
      });
      return newChecklist;
    }
  }

  // create a checklist item and add a reference element to the checklist.items array
  const create = async (input: ChecklistItem) => {
    const userId = authStore.get.userId();
    if (userId) {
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
      if (checklistData) {
        const updatedChecklist = { ...checklistData, items: [...checklistData.items, newChildItem] } as Checklist;
        await updateChecklist(updatedChecklist);
      }
      if (!checklistData) {
        await createChecklist({
          date: input.date,
          owner: userId,
          items: [newChildItem],
          started: false,
          completed: false
        });
      }
      return newChecklistItem;
    }
  }

  // update a checklist items title
  // update a checklist.items array reference to show the checklist item is completed
  // soft delete a checklist item by setting the corresponding checklist.items array element to deleted
  const update = async (
    input: CombinedChecklistItem,
    softDelete: boolean = false,
  ) => {
    const userId = authStore.get.userId();
    if (userId) {
      // check for the need to update the checklist item
      const originalChecklistItem = checklistItemsData?.find(checklistItem => checklistItem.id === input.id);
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
            endDate: frequencyChanged && input.frequency === ItemFrequency.NONE ? input.date : undefined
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

        console.log('completed item count: ', completedItemCount, checklistData);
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
          ...checklistData,
          items: updatedChecklistChildItems,
          started: isActive,
          completed: completedForFirstTime ? true : checklistData.completed
        });

      }
    }
  }

  // when removing recurrence from a checklist item:
  // - the current checklist item is soft deleted
  //   - checklistItem.endDate is set to the current day
  //   - checklist.items array reference is set to deleted 
  // - a new checklist item is created with the previous checklist items title
  //   - recurrence set to none 
  const removeRecurrence = async (input: CombinedChecklistItem) => {
    const userId = authStore.get.userId();
    if (userId) {
      // define soft delete checklist.items array element reference
      const softDelete: ChecklistChildItem = {
        itemId: input.id,
        completed: false,
        deleted: true,
        order: 1
      };
      // add soft delete reference
      const updatedListItems = checklistData!.items.map(childItem => {
        if (childItem.itemId === input.id) {
          return softDelete;
        } else {
          return childItem;
        }
      });
      const updatedChecklistData = { ...checklistData!, items: updatedListItems };
      await updateChecklist(updatedChecklistData);
      // update current checklist item with an end date,
      // so it does not appear on future days
      await updateChecklistItem({
        ...input,
        endDate: selectedDate.format('YYYY-MM-DD'),
        completed: undefined,
      } as ChecklistItem);
      // create new checklist item with previous checklist items details
      // this provides to the user the appearance that recurrence was removed
      const newChecklistItem = await createChecklistItem({
        id: v4(),
        owner: userId,
        title: input.title,
        date: input.date,
        frequency: ItemFrequency.NONE,
        weekday: DayOfWeek.NONE
      });
      // add the new checklist item reference to the checklist.items array
      updatedListItems.push({
        itemId: newChecklistItem.id,
        deleted: false,
        completed: input.completed,
        order: 1
      });
      await updateChecklist({ ...updatedChecklistData, items: updatedListItems });
      return newChecklistItem;
    }
  }

  const transformedChecklistItemsData = (checklistItemsData || [])
    .map(checklistItem => ({ ...checklistItem, completed: false }))

  return {
    checklistData,
    data,
    isLoading,
    addNewChecklist,
    create,
    update,
    removeRecurrence
  }

}
