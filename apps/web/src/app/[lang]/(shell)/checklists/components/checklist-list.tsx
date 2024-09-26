'use client';

import { MouseEvent, useEffect, useState } from 'react';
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
import { ChecklistCelebrationDialog } from './checklist-celebration-dialog';
import { ShareButton } from '@/components/social-share/share-button';
import { CHECKLIST_ITEM_MIN } from '../constants';
dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistListProps = {
  onComplete?(): void;
  showShareButton?: boolean;
  onShare?: () => void;
  todayDate?: string;
};

export function ChecklistList({
  onComplete = (() => { }),
  onShare = (() => { }),
  showShareButton = false,
  todayDate = '' }: ChecklistListProps) {

  const selectedDate = calendarStore.use.selectedDate();
  const [newChecklistItemCount, setNewChecklistItemCount] = useState<number>(CHECKLIST_ITEM_MIN);
  const {
    data: checklistData,
    isLoading: checklistLoading
  } = useGetChecklist(todayDate || selectedDate.format('YYYY-MM-DD'));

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

  const checklist = checklistData && checklistData.length ? checklistData[0] : undefined;

  const filteredChecklistItems = (checklistItemsData || [])
    .map((checklistItem) => {
      const listItem = (checklist?.items || []).find(
        (checklistChildItem) => checklistChildItem.itemId === checklistItem.id
      );
      const isSoftDeleted = listItem && listItem.deleted === true;
      const isValid = !isSoftDeleted;
      return isValid
        ? { item: checklistItem }
        : null;
    })
    .filter(checklistItem => checklistItem !== null);

  const checklistItems = filteredChecklistItems
    .map(({ item }) => {
      return (
        <ChecklistListItem
          key={item.id}
          item={item}
        />
      );
    });

  const filteredDailyTasks = (dailyChecklistItemsData || [])
    .map((checklistItem) => {
      const listItem = (checklist?.items || []).find(
        (checklistChildItem) => checklistChildItem.itemId === checklistItem.id
      );
      const isSameOrBeforeCreatedDate = selectedDate.isSameOrBefore(dayjs.tz(checklistItem.date), 'day');
      const isSoftDeleted = listItem && listItem.deleted === true;
      const isAfterEndDate = !listItem && checklistItem.endDate
        ? dayjs.tz(checklistItem.date).isBefore(dayjs.tz(checklistItem.endDate))
        : false;
      const isValid = !isSameOrBeforeCreatedDate && !isSoftDeleted && !isAfterEndDate;
      return isValid
        ? { item: checklistItem }
        : null;
    })
    .filter(checklistItem => checklistItem !== null);

  const dailyChecklistItems = filteredDailyTasks
    .map(({ item }) => {
      return (
        <ChecklistRecurringItem
          key={item.id}
          item={item}
        />
      );
    });

  const newItems = Array.from({ length: newChecklistItemCount }, (_, i) => (
    <ChecklistNewItem key={`checklist-new-item-${i}`} order={i + 1} />
  ));

  const handleAddNew = () => {
    analytics.track('Click', {
      element_id: 'checklist-add-new-button',
      parent_id: 'Checklists',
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

  const handleShare = (event: MouseEvent<HTMLElement>) => {
    event.preventDefault();
    onShare?.();
  }

  useEffect(() => {
    if (!isLoading) {
      let newItemsNeeded = CHECKLIST_ITEM_MIN
        - checklistItems.length
        - dailyChecklistItems.length;
      const newItemsToShow = newItemsNeeded < 0 ? 0 : newItemsNeeded;
      setNewChecklistItemCount(newItemsToShow);
    }
  }, [
    selectedDate,
    isLoading,
    checklistData,
    checklistItemsData
  ]);

  useEffect(() => {
    const isActive = checklist?.items.some(item => item.completed);
    if (isActive) {
      onComplete();
    }
  }, [checklist?.items, checklistData, onComplete]);

  // add task titles for selected date to state store for reuse in dashboard
  useEffect(() => {
    const titles = [
      ...filteredChecklistItems,
      ...filteredDailyTasks
    ].map(({ item }) => item.title);
    calendarStore.set.taskTitles(titles);
  }, [filteredChecklistItems, filteredDailyTasks])

  return (
    <>
      {isLoading && (
        <Typography sx={{ mt: 1, ml: 1 }}>
          <Trans id="checklist.loading">Loading Checklist...</Trans>
        </Typography>
      )}
      {!isLoading && (
        <Box id="checklist-list">
          {dailyChecklistItems}
          {checklistItems}
          {newItems}
          <Box sx={{
            display: 'flex', justifyContent: 'space-between'
          }}>
            <Button
              id="checklist-add-new-button"
              variant="text"
              startIcon={<AddIcon />}
              onClick={handleAddNew}
              sx={{ mt: 1 }}
            >
              <Trans id="checklist.add">Add New</Trans>
            </Button>

            {showShareButton && <ShareButton isTextButton onClick={handleShare} />}
          </Box>
        </Box>
      )}
      <ChecklistCelebrationDialog />
    </>
  );
}
