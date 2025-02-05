'use client';

import { useUpdatedValue } from '@/hooks/use-updated-value';
import { ItemFrequency } from '@/__generated__/API';
import {
  getChecklistQuery,
  listDailyRecurringChecklistItemsQuery
} from '@/api/checklists/queries';
import {
  ChecklistItem,
  CombinedChecklistItem,
  PopulatedChecklist
} from '@/api/checklists/types';
import { useCreateChecklist } from '@/api/checklists/use-create-checklist';
import { useUpdateChecklist } from '@/api/checklists/use-update-checklist';
import {
  checklistIsActive,
  checklistIsCompleted,
  transformUpdatesToNewChecklist
} from '@/api/checklists/util';
import { ShareButton } from '@/components/social-share/share-button';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { checklistCelebrationDialogStore } from '@/stores/checklist-celebration-dialog-store';
import { checklistStore } from '@/stores/checklist-store';
import { Trans } from '@lingui/macro';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { v4 } from 'uuid';
import { CHECKLIST_ITEM_MIN } from '../constants';
import { ChecklistDialogOption } from '../types';
import { ChecklistListItem } from './checklist-list-item';
import { ChecklistNewItem } from './checklist-new-item';
import { ChecklistNewRecurringItem } from './checklist-new-recurring-item';
import { ChecklistCelebrationDialog } from './dialogs/checklist-celebration-dialog';
import {
  dashboardCardItemCompleted,
  sendBrazeDashboardTaskStartedEvent
} from '../../components/dashboard/utils/send-braze-dashboard-events';
import { Entitlement } from '@/entitlements/enums';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { LockOutlined } from '@mui/icons-material';
import { ChecklistLoading } from './checklist-loading';

dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistListProps = {
  onComplete?(): void;
  showShareButton?: boolean;
  onShare?: () => void;
  todayDate?: string;
};

/**
 * The wrapper component surrounding checklist items.
 */
export function ChecklistList({
  onShare,
  onComplete,
  showShareButton = false,
  todayDate
}: ChecklistListProps) {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const [isClient, setIsClient] = useState(false);
  const [newChecklistItemCount, setNewChecklistItemCount] = useState<number>(0);
  const graphqlClient = useGraphqlClient();
  const selectedDate = todayDate || checklistStore.use.selectedDate();
  const minPlaceholderCount = checklistStore.use.minPlaceholderCount();
  const onCompleteRef = useUpdatedValue(onComplete);
  const queryClient = useQueryClient();

  const { data: checklist, isLoading: checklistLoading } = useSuspenseQuery(
    getChecklistQuery(graphqlClient, userId || '', selectedDate)
  );

  const {
    data: dailyRecurringChecklistItems,
    isLoading: recurringItemsLoading
  } = useSuspenseQuery(
    listDailyRecurringChecklistItemsQuery(graphqlClient, userId || '')
  );

  const { mutateAsync: createChecklist } = useCreateChecklist();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();

  // handle creation of a new checklist item
  const handleCreate = async (input: ChecklistItem) => {
    if (userId) {
      const newChildItem = {
        ...input,
        completed: false,
        deleted: false,
        order: 1
      };
      if (!checklist) {
        const newChecklist: PopulatedChecklist = {
          date: selectedDate,
          owner: userId,
          started: false,
          completed: false,
          items: [newChildItem]
        };

        await createChecklist({ input: newChecklist, updates: [] });
        const isCompleted = dashboardCardItemCompleted(
          queryClient,
          userId ?? '',
          'CHECKLIST'
        );
        if (!isCompleted) {
          sendBrazeDashboardTaskStartedEvent(
            queryClient,
            userId ?? '',
            'CHECKLIST'
          );
        }
      } else {
        const updatedChecklistItems = [...checklist.items, newChildItem];
        const updatedChecklist: PopulatedChecklist = {
          date: checklist.date,
          owner: checklist.owner,
          started: checklist.started as boolean,
          completed: checklist.completed as boolean,
          items: updatedChecklistItems
        };
        await updateChecklist({
          input: updatedChecklist,
          creates: [newChildItem],
          updates: []
        });
      }
    }
  };

  // handle change to a checklist
  const handleChange = async (
    creates: CombinedChecklistItem[],
    updates: CombinedChecklistItem[]
  ) => {
    const updatedChecklist = transformUpdatesToNewChecklist(
      creates,
      updates,
      checklist,
      userId
    );

    await updateChecklist({
      input: updatedChecklist,
      creates,
      updates
    });
  };

  // handle adding a checklist item reference to a checklist
  const addChecklistItemReference = async (item: CombinedChecklistItem) => {
    if (checklist) {
      const updatedItems = [...checklist.items, item];
      let updatedChecklist = { ...checklist, items: updatedItems };
      updatedChecklist.started = checklistIsActive(updatedChecklist);
      const firstTimeCompleted =
        !checklist.completed && checklistIsCompleted(updatedChecklist);
      if (firstTimeCompleted) {
        checklistCelebrationDialogStore.set.isOpen(true);
      }
      await updateChecklist({
        input: updatedChecklist,
        creates: [],
        updates: []
      });
    } else {
      if (userId) {
        const newChecklist: PopulatedChecklist = {
          date: selectedDate,
          owner: userId,
          started: item.completed,
          completed: false,
          items: [item]
        };
        await createChecklist({ input: newChecklist, updates: [] });
      }
    }
  };

  const recurringChecklistItemData =
    checklist?.items.filter((checklistItem) => {
      const isFrequency = checklistItem.frequency === ItemFrequency.DAILY;
      const validEndRange = checklistItem.endDate
        ? dayjs
          .tz(selectedDate)
          .isBefore(dayjs.tz(checklistItem.endDate), 'day')
        : true;
      return isFrequency && validEndRange;
    }) || [];

  const nonRecurringChecklistItemData =
    checklist?.items.filter((checklistItem) => {
      const isFrequency = checklistItem.frequency === ItemFrequency.NONE;
      return isFrequency && !checklistItem.deleted;
    }) || [];

  const newRecurringChecklistItemData = useMemo(
    () =>
      dailyRecurringChecklistItems
        .map((checklistItem) => {
          const itemInChecklist = checklist?.items.find(
            (item) => item.id === checklistItem.id
          );
          return {
            id: checklistItem.id,
            date: checklistItem.date,
            title: checklistItem.title,
            endDate: checklistItem.endDate,
            frequency: checklistItem.frequency,
            weekday: checklistItem.weekday,
            completed: itemInChecklist?.completed || false,
            deleted: itemInChecklist?.deleted || false,
            order: itemInChecklist?.order || 1
          } as CombinedChecklistItem;
        })
        .filter((checklistItem) => {
          const existingRenderedItem = checklist?.items.find(
            (item) => item.id === checklistItem.id
          );
          const isSoftDeleted =
            checklist?.items.find(
              (item) => item.id === checklistItem.id && item.deleted
            ) || false;
          const validStartRange = dayjs
            .tz(selectedDate)
            .isSameOrAfter(dayjs.tz(checklistItem.date), 'day');
          const validEndRange = checklistItem.endDate
            ? dayjs
              .tz(selectedDate)
              .isBefore(dayjs.tz(checklistItem.endDate), 'day')
            : true;
          const isOnCreatedDate = checklistItem.date === selectedDate;
          return (
            !isSoftDeleted &&
            !existingRenderedItem &&
            validStartRange &&
            validEndRange &&
            !isOnCreatedDate
          );
        }),
    [dailyRecurringChecklistItems, checklist?.items, selectedDate]
  );

  // handle click of the add new checklist item button
  const handleAddNewButtonClick = () => {
    if (!isEntitled) {
      showUpsell();
    } else {
      analytics.track('Click', {
        element_id: 'checklist-add-new-button',
        parent_id: 'Checklists',
        type: 'BUTTON'
      });
      const totalItemCount =
        recurringChecklistItemData.length +
        nonRecurringChecklistItemData.length +
        newRecurringChecklistItemData.length +
        newChecklistItemCount;
      checklistStore.set.minPlaceholderCount(totalItemCount + 1);

      setTimeout(() => {
        const inputElement = document.getElementById(
          `new-checklist-item-input-${newChecklistItemCount + 1}`
        );
        if (inputElement) {
          inputElement.focus();
        }
      }, 500);
    }
  };

  // handle editing a new recurring checklist item from a previous date
  const handleEditNewRecurringItem = async (
    item: CombinedChecklistItem,
    title: string,
    option: ChecklistDialogOption
  ) => {
    const updatedChecklistItem = {
      ...item,
      deleted: true,
      endDate: dayjs.tz(selectedDate).subtract(1, 'day').format('YYYY-MM-DD')
    };

    // the single instance edit is working, with and without checklist
    if (option === ChecklistDialogOption.SINGLE_INSTANCE) {
      const newChecklistItem = {
        ...item,
        id: v4(),
        date: selectedDate,
        title,
        frequency: ItemFrequency.NONE
      };
      if (checklist) {
        await handleChange([newChecklistItem], [updatedChecklistItem]);
      } else {
        if (userId) {
          const newChecklist: PopulatedChecklist = {
            date: selectedDate,
            owner: userId,
            started: false,
            completed: false,
            items: [newChecklistItem, updatedChecklistItem]
          };
          await createChecklist({ input: newChecklist, updates: [] });
        }
      }
    }

    if (option === ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES) {
      const newChecklistItem: CombinedChecklistItem = {
        id: v4(),
        owner: item.owner,
        date: selectedDate,
        title,
        frequency: ItemFrequency.DAILY,
        weekday: item.weekday,
        order: 1,
        completed: item.completed,
        deleted: false
      };
      if (checklist) {
        await handleChange([newChecklistItem], [updatedChecklistItem]);
      } else {
        setNewChecklistItemCount((prev) => prev + 1);
        if (userId) {
          const newChecklist: PopulatedChecklist = {
            date: selectedDate,
            owner: userId,
            started: false,
            completed: false,
            items: [newChecklistItem]
          };
          await createChecklist({
            input: newChecklist,
            updates: [updatedChecklistItem]
          });
        }
      }
    }
  };

  const handleDeleteRecurringItem = async (
    item: CombinedChecklistItem,
    option: ChecklistDialogOption
  ) => {
    if (option === ChecklistDialogOption.SINGLE_INSTANCE) {
      const updatedChecklistItem: CombinedChecklistItem = {
        id: item.id,
        date: item.date,
        title: item.title,
        owner: item.owner,
        frequency: item.frequency,
        weekday: item.weekday,
        order: item.order,
        completed: false,
        deleted: true
      };
      if (checklist) {
        const updatedItems = [...checklist.items, updatedChecklistItem];
        await updateChecklist({
          input: { ...checklist, items: updatedItems },
          creates: [],
          updates: []
        });
      } else {
        if (userId) {
          const newChecklist: PopulatedChecklist = {
            date: selectedDate,
            owner: userId,
            started: false,
            completed: false,
            items: [updatedChecklistItem]
          };
          await createChecklist({
            input: newChecklist,
            updates: [updatedChecklistItem]
          });
        }
      }
    }
    if (option === ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES) {
      const updatedChecklistItem: CombinedChecklistItem = {
        id: item.id,
        date: item.date,
        title: item.title,
        owner: item.owner,
        frequency: item.frequency,
        weekday: item.weekday,
        order: item.order,
        completed: false,
        deleted: true,
        endDate: dayjs.tz(selectedDate).subtract(1, 'day').format('YYYY-MM-DD')
      };
      if (checklist) {
        const existingItem = checklist.items.find(
          (item) => item.id === updatedChecklistItem.id
        );
        let updatedChecklistItems: CombinedChecklistItem[] = [];
        if (existingItem) {
          updatedChecklistItems = checklist.items.map((item) => {
            if (item.id === updatedChecklistItem.id) {
              return updatedChecklistItem;
            } else {
              return item;
            }
          });
        } else {
          updatedChecklistItems = [...checklist.items, updatedChecklistItem];
        }
        const updatedChecklist = { ...checklist, items: updatedChecklistItems };

        await updateChecklist({
          input: updatedChecklist,
          creates: [],
          updates: [updatedChecklistItem]
        });
      } else {
        if (userId) {
          const newChecklist: PopulatedChecklist = {
            date: selectedDate,
            owner: userId,
            started: false,
            completed: false,
            items: [updatedChecklistItem]
          };
          await createChecklist({
            input: newChecklist,
            updates: [updatedChecklistItem]
          });
        }
      }
    }
  };

  const taskTitles = [
    ...recurringChecklistItemData,
    ...nonRecurringChecklistItemData,
    ...newRecurringChecklistItemData
  ].map((item) => item.title);

  // adjust the number of new checklist item placeholders according to
  // the minumum minus the existing number of checklist item rows
  const adjustNewItemCount = useCallback(() => {
    let newItemsNeeded = minPlaceholderCount;
    if (checklist) {
      const deletedItemsLength = checklist.items.filter(
        (item) => !item.deleted
      ).length;
      newItemsNeeded -= deletedItemsLength;
    }
    newItemsNeeded - dailyRecurringChecklistItems.length;
    newItemsNeeded -= newRecurringChecklistItemData.length;
    if (newItemsNeeded < 0) {
      newItemsNeeded = 0;
    }
    setNewChecklistItemCount(newItemsNeeded);
  }, [
    minPlaceholderCount,
    checklist,
    dailyRecurringChecklistItems,
    newRecurringChecklistItemData,
    setNewChecklistItemCount
  ]);

  // recurring checklist items already in the checklist
  const mappedRecurringChecklistItemsData = recurringChecklistItemData.map(item => ({ ...item, new: false }));
  // recurring checklist items not in the checklist
  const mappedNewRecurringChecklistItemsData = newRecurringChecklistItemData.map(item => ({ ...item, new: true }));
  // both need to be sorted together by createdAt
  const combinedRecurringChecklistItemData = [...mappedRecurringChecklistItemsData, ...mappedNewRecurringChecklistItemsData]
    .sort((a, b) => {
      if (dayjs(a.createdAt).isBefore(b.createdAt)) {
        return -1;
      } else {
        return 1;
      }
    });

  const recurringChecklistItems = combinedRecurringChecklistItemData.map(
    (checklistItem) => {
      if (checklistItem.new) {
        return (
          <ChecklistNewRecurringItem
            key={`checklist-item-${checklistItem.id}`}
            item={checklistItem}
            onChange={handleChange}
            onAdd={addChecklistItemReference}
            onEditNew={handleEditNewRecurringItem}
            onDelete={handleDeleteRecurringItem}
          />
        );
      } else {
        return (
          <ChecklistListItem
            key={`checklist-item-${checklistItem.id}`}
            item={checklistItem}
            onChange={handleChange}
          />
        );
      }
    }
  );

  const nonRecurringChecklistItems = nonRecurringChecklistItemData.map(
    (checklistItem, i) => {
      return (
        <ChecklistListItem
          key={`checklist-item-${checklistItem.id}`}
          item={checklistItem}
          onChange={handleChange}
        />
      );
    }
  );

  const newChecklistItems = Array.from(
    { length: newChecklistItemCount },
    (_, i) => (
      <ChecklistNewItem
        key={`checklist-new-item-${i}`}
        order={i + 1}
        onCreate={handleCreate}
      />
    )
  );

  useEffect(() => {
    if (checklist?.started && onCompleteRef.current) {
      onCompleteRef.current();
    }
  }, [checklist?.started, onCompleteRef]);

  useEffect(() => {
    adjustNewItemCount();
  }, [
    adjustNewItemCount,
    selectedDate,
    checklist,
    newRecurringChecklistItemData,
    minPlaceholderCount
  ]);

  useEffect(() => {
    checklistStore.set.minPlaceholderCount(CHECKLIST_ITEM_MIN);
  }, [selectedDate]);

  useEffect(() => {
    checklistStore.set.taskTitles(taskTitles);
  }, [taskTitles]);

  useEffect(() => {
    if (todayDate) {
      checklistStore.set.selectedDate(todayDate);
    }
  }, [todayDate]);

  useEffect(() => setIsClient(true), [isClient]);

  const {
    isEntitled,
    showUpsell,
    isLoading: entitlementsLoading
  } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

  const isLoading =
    checklistLoading || recurringItemsLoading || entitlementsLoading;

  if (isLoading) {
    return <ChecklistLoading />;
  }

  return (
    <>
      {isClient && (
        <>
          {recurringChecklistItems}
          {nonRecurringChecklistItems}
        </>
      )}
      {newChecklistItems}
      <Box
        id="checklist-list"
        sx={{
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        {isClient && userId && (
          <Button
            id="checklist-add-new-button"
            variant="text"
            startIcon={isEntitled ? <AddIcon /> : <LockOutlined />}
            onClick={handleAddNewButtonClick}
            sx={{ mt: 1 }}
          >
            <Trans id="checklist.add">Add New</Trans>
          </Button>
        )}
        {showShareButton && <ShareButton isTextButton onClick={onShare} />}
      </Box>
      <ChecklistCelebrationDialog />
    </>
  );
}
