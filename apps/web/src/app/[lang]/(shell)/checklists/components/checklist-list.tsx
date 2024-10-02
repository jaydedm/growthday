'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import { ChecklistNewItem } from './checklist-new-item';
import { ChecklistListItem } from './checklist-list-item';
import { checklistStore } from '@/stores/checklist-store';
import { ChecklistCelebrationDialog } from './checklist-celebration-dialog';
import { CHECKLIST_ITEM_MIN } from '../constants';
import { useCombinedChecklistItems } from '@/api/checklists/use-combined-checklist-items';
import { ShareButton } from '@/components/social-share/share-button';
import ChecklistSkeleton from './checklist-skeleton';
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
  onComplete = (() => { }),
  onShare = (() => { }),
  showShareButton = false,
  todayDate }: ChecklistListProps) {
  // store the number of placeholder checklist items to show at the bottom of the list
  const [newChecklistItemCount, setNewChecklistItemCount] = useState<number>(CHECKLIST_ITEM_MIN);
  const { data: combinedChecklistItemsData, isLoading, create } = useCombinedChecklistItems(todayDate);

  // handle click of the add new checklist item button
  const handleAddNewButtonClick = () => {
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

  // adjust the number of new checklist item placeholders according to
  // the minumum minus the existing number of checklist item rows
  const adjustNewItemCount = () => {
    if (combinedChecklistItemsData) {
      let newItemsNeeded = CHECKLIST_ITEM_MIN;
      if (combinedChecklistItemsData) {
        newItemsNeeded -= combinedChecklistItemsData.length;
      }
      if (newItemsNeeded < 0) {
        newItemsNeeded = 0;
      }
      setNewChecklistItemCount(newItemsNeeded);
    }
  }

  const checklistItems = (combinedChecklistItemsData || []).map((checklistItem) => (
    <ChecklistListItem key={checklistItem.id} item={checklistItem as any} />
  ));

  // new checklist item placeholders
  const newChecklistItems = Array.from({ length: newChecklistItemCount }, (_, i) => (
    <ChecklistNewItem
      key={`checklist-new-item-${i}`}
      order={i + 1}
      onCreate={input => create(input)}
    />
  ));

  // set the new number of placeholder items when checklist items rows change
  useEffect(() => {
    adjustNewItemCount();
  }, [
    combinedChecklistItemsData
  ]);

  // used by dashboard to trigger completed dashboard checklist, meaning the checklist is in active status
  useEffect(() => {
    const isActive = combinedChecklistItemsData?.some(item => item.completed);
    if (isActive) {
      onComplete();
    }
  }, [combinedChecklistItemsData, onComplete]);

  // add task titles for selected date to state store for reuse in dashboard
  useEffect(() => {
    if (combinedChecklistItemsData) {
      const titles = combinedChecklistItemsData.map((item) => item.title);
      checklistStore.set.taskTitles(titles);
    }
  }, [combinedChecklistItemsData]);

  // just for dev logging
  if (isLoading) {
    return (
      <ChecklistSkeleton />
    );
  }

  return (
    <>
      <Box id="checklist-list">
        {/* render combined checklist items */}
        {checklistItems}

        {/* render new checklist item placeholders */}
        {newChecklistItems}

        {/* action buttons */}
        <Box sx={{
          display: 'flex', justifyContent: 'space-between'
        }}>
          <Button
            id="checklist-add-new-button"
            variant="text"
            startIcon={<AddIcon />}
            onClick={handleAddNewButtonClick}
            sx={{ mt: 1 }}
          >
            <Trans id="checklist.add">Add New</Trans>
          </Button>
          {showShareButton && <ShareButton isTextButton onClick={onShare} />}
        </Box>

        {/* dialogs */}
        <ChecklistCelebrationDialog />
      </Box>
    </>
  );
}
