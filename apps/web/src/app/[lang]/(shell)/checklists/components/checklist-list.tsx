'use client';

import { useEffect, useState } from 'react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import AddIcon from '@mui/icons-material/Add';
import { useGetChecklist } from '@/api/checklists/use-checklist';
import { useListAllChecklistItems } from '@/api/checklists/use-checklist-item';
import { ChecklistListItem } from './checklist-list-item';
import { ChecklistNewItem } from './checklist-new-item';
import { calendarStore } from '@/stores/calendar-store';

export function ChecklistList() {
  const selectedDate = calendarStore.use.selectedDate();
  const [newChecklistItemCount, setNewChecklistItemCount] = useState<number>(0);
  const {
    data: checklistData,
    isLoading: checklistLoading,
    isSuccess: checklistSuccess
  } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));
  const {
    data: checklistItemsData,
    isLoading: checklistItemsLoading,
    isSuccess: checklistItemSuccess
  } = useListAllChecklistItems();
  const isLoading = checklistLoading || checklistItemsLoading;

  useEffect(() => {
    const minNumberOfNewItems = 3;
    if (!isLoading && checklistItemsData) {
      const newItemsNeeded = minNumberOfNewItems - checklistItemsData.length;
      const newItemsToShow = newItemsNeeded < 0 ? 0 : newItemsNeeded;
      setNewChecklistItemCount(newItemsToShow);
    }
    if (!isLoading && !checklistItemsData) {
      setNewChecklistItemCount(minNumberOfNewItems);
    }
  }, [isLoading, checklistItemsData, checklistData, selectedDate]);

  const checklistItems = (checklistItemsData || []).map((checklistItem) => {
    const listItem = (checklistData?.items || []).find(
      (checklistChildItem) => checklistChildItem.itemId === checklistItem.id
    );
    return (
      <ChecklistListItem
        key={checklistItem.id}
        list={checklistData}
        listItem={listItem}
        item={checklistItem}
      />
    );
  });

  const newItems = Array.from({ length: newChecklistItemCount }, (_, i) => (
    <ChecklistNewItem key={`checklist-new-item-${i}`} order={i + 1} />
  ));

  return (
    <Paper sx={{ mt: 2, borderRadius: 1, padding: '20px' }}>
      {isLoading && !checklistItemSuccess && !checklistSuccess && (
        <Trans id="checklist.loading">Loading Checklist...</Trans>
      )}
      {!isLoading && (
        <Box>
          {checklistItems}
          {newItems}
          <Button
            id="checklist-add-new-button"
            variant="text"
            startIcon={<AddIcon />}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'checklist-add-new-button',
                type: 'BUTTON'
              });
              setNewChecklistItemCount((prev) => prev + 1);
            }}
            sx={{ mt: 1 }}
          >
            <Trans id="checklist.add">Add New</Trans>
          </Button>
        </Box>
      )}
    </Paper>
  );
}
