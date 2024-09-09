'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import { useGetChecklist } from '@/api/checklists/use-checklist';
import {
  useListAllChecklistItemsForSelectedDate,
  useListAllDailyRecurringChecklistItems
} from '@/api/checklists/use-checklist-item';
import { ChecklistListItem } from './checklist-list-item';
import { ChecklistNewItem } from './checklist-new-item';
import { calendarStore } from '@/stores/calendar-store';
import { ChecklistRecurringItem } from './checklist-recurring-item';
import { Typography } from '@mui/material';
import { ChecklistCelebrationModal } from './checklist-celebration-modal';
dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistListProps = {
  onComplete?(): void;
};

export function ChecklistList({ onComplete = (() => { }) }: ChecklistListProps) {
  const minNumberOfNewItems = 3;
  const selectedDate = calendarStore.use.selectedDate();
  const [newChecklistItemCount, setNewChecklistItemCount] = useState<number>(minNumberOfNewItems);
  const {
    data: checklistData,
    isLoading: checklistLoading
  } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));

  const {
    data: checklistItemsData,
    isLoading: checklistItemsLoading
  } = useListAllChecklistItemsForSelectedDate();

  const {
    data: dailyChecklistItemsData,
    isLoading: dailyChecklistItemsLoading
  } = useListAllDailyRecurringChecklistItems();

  const isLoading =
    checklistLoading
    || checklistItemsLoading
    || dailyChecklistItemsLoading;

  const checklistItems = (checklistItemsData || []).map((checklistItem) => {
    const listItem = (checklistData?.items || []).find(
      (checklistChildItem) => checklistChildItem.itemId === checklistItem.id
    );
    const isSoftDeleted = listItem && listItem.deleted === true;
    return !isSoftDeleted ? (
      <ChecklistListItem
        key={checklistItem.id}
        list={checklistData}
        listItem={listItem}
        item={checklistItem}
      />
    ) : null;
  });

  const dailyChecklistItems = (dailyChecklistItemsData || [])
    .map((checklistItem) => {
      const listItem = (checklistData?.items || []).find(
        (checklistChildItem) => checklistChildItem.itemId === checklistItem.id
      );
      const isSameOrBeforeCreatedDate = selectedDate.isSameOrBefore(dayjs.tz(checklistItem.date), 'day');
      const isSoftDeleted = listItem && listItem.deleted === true;
      const isAfterEndDate = !listItem && checklistItem.endDate ?
        dayjs.tz(checklistItem.date).isBefore(dayjs.tz(checklistItem.endDate)) : false;

      return !isSameOrBeforeCreatedDate && !isSoftDeleted && !isAfterEndDate ? (
        <ChecklistRecurringItem
          key={checklistItem.id}
          list={checklistData}
          listItem={listItem}
          item={checklistItem}
        />
      ) : null;
    });

  const newItems = Array.from({ length: newChecklistItemCount }, (_, i) => (
    <ChecklistNewItem key={`checklist-new-item-${i}`} order={i + 1} />
  ));

  const handleAddNew = () => {
    analytics.track('Click', {
      element_id: 'checklist-add-new-button',
      type: 'BUTTON'
    });
    setNewChecklistItemCount((prev) => prev + 1);
    setTimeout(() => {
      const inputElement = document.getElementById(`new-checklist-item-input-${newChecklistItemCount + 1}`);
      if (inputElement) {
        inputElement.focus();
      }
    }, 200);
  }

  useEffect(() => {
    if (!isLoading) {
      let newItemsNeeded = minNumberOfNewItems
        - checklistItems.filter(item => item !== null).length
        - dailyChecklistItems.filter(item => item !== null).length;
      const newItemsToShow = newItemsNeeded < 0 ? 0 : newItemsNeeded;
      setNewChecklistItemCount(newItemsToShow);
    }
  }, [
    selectedDate,
    isLoading,
    checklistItemsData
  ]);

  useEffect(() => {
    const isActive = checklistData?.items.some(item => item.completed);
    if (isActive) {
      onComplete();
    }
  }, [
    checklistData,
    onComplete
  ]);
  return (
    <>
      {
        isLoading &&
        <Typography sx={{ mt: 1, ml: 1 }}>
          <Trans id="checklist.loading">Loading Checklist...</Trans>
        </Typography>
      }
      {!isLoading && (
        <Box>
          {dailyChecklistItems}
          {checklistItems}
          {newItems}
          <Button
            id="checklist-add-new-button"
            variant="text"
            startIcon={<AddIcon />}
            onClick={handleAddNew}
            sx={{ mt: 1 }}
          >
            <Trans id="checklist.add">Add a task</Trans>
          </Button>
        </Box>
      )}
      <ChecklistCelebrationModal />
    </>
  );
}
