'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import AddIcon from '@mui/icons-material/Add';
import {
  useGetChecklist
} from '@/api/checklists/use-checklist';
import {
  useListAllChecklistItemsForSelectedDate,
  useListAllDailyRecurringChecklistItems,
  useListAllWeeklyRecurringChecklistItems
} from '@/api/checklists/use-checklist-item';
import { ChecklistListItem } from './checklist-list-item';
import { ChecklistNewItem } from './checklist-new-item';
import { calendarStore } from '@/stores/calendar-store';
import { ChecklistRecurringItem } from './checklist-recurring-item';
import { Typography } from '@mui/material';

export function ChecklistList() {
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

  const {
    data: weeklyChecklistItemsData,
    isLoading: weeklyChecklistItemsLoading
  } = useListAllWeeklyRecurringChecklistItems();

  const isLoading =
    checklistLoading
    || checklistItemsLoading
    || dailyChecklistItemsLoading
    || weeklyChecklistItemsLoading;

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
      const isSameOrBeforeCreatedDate = selectedDate.isSameOrBefore(dayjs(checklistItem.date), 'day');
      const isSoftDeleted = listItem && listItem.deleted === true;
      const isAfterEndDate = !listItem && checklistItem.endDate ?
        dayjs(checklistItem.date).isBefore(dayjs(checklistItem.endDate)) : false;

      return !isSameOrBeforeCreatedDate && !isSoftDeleted && !isAfterEndDate ? (
        <ChecklistRecurringItem
          key={checklistItem.id}
          list={checklistData}
          listItem={listItem}
          item={checklistItem}
        />
      ) : null;
    });

  const weeklyChecklistItems = (weeklyChecklistItemsData || [])
    .map((checklistItem) => {
      const listItem = (checklistData?.items || []).find(
        (checklistChildItem) => checklistChildItem.itemId === checklistItem.id
      );
      const isSameOrBeforeCreatedWeek = selectedDate.isSameOrBefore(dayjs(checklistItem.date), 'week');
      const isSoftDeleted = listItem && listItem.deleted === true;
      const isAfterEndDate = !listItem && checklistItem.endDate ?
        dayjs(checklistItem.date).isBefore(dayjs(checklistItem.endDate)) : false;
      return !isSameOrBeforeCreatedWeek && !isSoftDeleted && !isAfterEndDate ? (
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
        - dailyChecklistItems.filter(item => item !== null).length
        - weeklyChecklistItems.filter(item => item !== null).length;
      const newItemsToShow = newItemsNeeded < 0 ? 0 : newItemsNeeded;
      setNewChecklistItemCount(newItemsToShow);
    }
  }, [
    selectedDate,
    isLoading,
    checklistItemsData
  ]);

  return (
    <Paper sx={{ mt: 2, borderRadius: 1, padding: '20px', minHeight: '210px' }}>
      {
        isLoading &&
        <Typography sx={{ mt: 1, ml: 1 }}>
          <Trans id="checklist.loading">Loading Checklist...</Trans>
        </Typography>
      }
      {!isLoading && (
        <Box>
          {dailyChecklistItems}
          {weeklyChecklistItems}
          {checklistItems}
          {newItems}
          <Button
            id="checklist-add-new-button"
            variant="text"
            startIcon={<AddIcon />}
            onClick={handleAddNew}
            sx={{ mt: 1 }}
          >
            <Trans id="checklist.add">Add New</Trans>
          </Button>
        </Box>
      )}
    </Paper>
  );
}
