'use client';

import { ChangeEvent, KeyboardEvent, MouseEvent, useState, useRef } from 'react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import RepeatIcon from '@mui/icons-material/Repeat';
import { ItemFrequency } from '@/__generated__/API';
import {
  CombinedChecklistItem
} from '@/api/checklists/types';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
import { ChecklistEditDialog } from './checklist-edit-dialog';
import { ChecklistDeleteDialog } from './checklist-delete-dialog';
import { ChecklistDialogOption } from '../types';
import { useCombinedChecklistItems } from '@/api/checklists/use-combined-checklist-items';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Input properties for the ChecklistListItemProps component.
 */
export type ChecklistListItemProps = {
  item: CombinedChecklistItem;
};

/**
 * A checklist item.
 */
export function ChecklistListItem({
  item,
}: ChecklistListItemProps) {
  const inputRef = useRef<HTMLInputElement>();
  const selectedDate = calendarStore.use.selectedDate();
  const isCurrentDay = selectedDate.isSame(dayjs.tz(), 'day');
  const [title, setTitle] = useState<string>(item.title);
  const [isChecked, setIsChecked] = useState<boolean>(item.completed);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [menuAnchorEl, setMenuAnchorEl] =
    useState<null | HTMLElement>(null);
  const { i18n } = useLingui();
  const { update, removeRecurrence, checklistData, addNewChecklist } = useCombinedChecklistItems();

  /**
   * Handle the checkbox checked/unchecked event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    setIsChecked(prev => !prev);
    if (!checklistData) {
      await addNewChecklist();
    }
    await update({...item, completed: event.target.checked});
  };

  /**
   * Save changes to title.
   */
  const saveTitle = async () => {
    await update({ ...item, title });
  };

  /**
   * Handle change of checklist item recurrence between daily recurrence and no recurrence.
   */
  const handleChangeRecurrence = async (frequency: ItemFrequency) => {
    setMenuAnchorEl(null);
    update({...item, frequency});
  };

  /**
   * Handle click of the delete button.
   */
  const handleDelete = async () => {
    analytics.track('Click', {
      element_id: 'checklist-item-delete-button',
      parent_id: 'Checklists',
      type: 'BUTTON',
      context: {
        title,
        selectedYear: selectedDate.format('YYYY'),
        selectedMonth: selectedDate.format('MM'),
        selectedDate: selectedDate.format('DD')
      }
    });
    setMenuAnchorEl(null);
    if (item.frequency === ItemFrequency.DAILY) {
      // open delete modal
      setDeleteDialogOpen(true);
      analytics.track('Element Visible', {
        element_id: `checklist-delete-dialog`,
        parent_id: 'Checklists',
        type: 'MODAL'
      });
    }
    if (item.frequency === ItemFrequency.NONE) {
      // soft delete checklist item
      // update checklist item with end date
      await update({...item, endDate: selectedDate.format('YYYY-MM-DD')}, true);
    }
  };

  /**
   * Handle the text input keydown event.
   */
  const handleKeyDown = async (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && title.trim()) {
      // shift + enter creates new line
      if (event.shiftKey) return;
      event.preventDefault();
      if (item.frequency === ItemFrequency.NONE) {
        // update checklist item
        await update({...item, title});
        (event.target as HTMLElement).blur();
      }
      if (item.frequency === ItemFrequency.DAILY) {
        setEditDialogOpen(true);
        analytics.track('Element Visible', {
          element_id: `checklist-edit-dialog`,
          parent_id: 'Checklists',
          type: 'MODAL'
        });
      }
    }
  };

  /**
   * Handle click of the save button from within the delete dialog.
   */
  const handleDeleteDialogSave = async (option: ChecklistDialogOption) => {
    switch (option) {
      case ChecklistDialogOption.SINGLE_INSTANCE:
        // soft delete current checklist item
        await update(item, true);
        break;
      case ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES:
        // soft delete and set endDate on current checklist item
        await update(item, true);
        break;
    }
  }

  /**
   * Handle the edit dialog save event.
   */
  const handleEditDialogSave = async (option: ChecklistDialogOption) => {
    const userId = authStore.get.userId();
    if (userId) {
      switch (option) {
        case ChecklistDialogOption.SINGLE_INSTANCE:
          await removeRecurrence(item);
          break;
        case ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES:
          await update({ ...item, title });
          break;
      }
    }
    if (inputRef.current) {
      inputRef.current.blur();
    }
    setEditDialogOpen(false);
  }


  /**
   * Handle the text input focus event.
   */
  const handleFocus = () => {
    setIsFocused(true);
  };

  /**
   * Handle the text input blur event.
   */
  const handleBlur = async () => {
    setIsFocused(false);
    if (title.length > 0) {
      await saveTitle();
    }
  };

  return (
    <>
      <Stack>
        <Stack
          flexGrow={1}
          sx={{
            '&:hover': {
              backgroundColor: theme => theme.palette.action.hover
            }
          }}
        >
          <Box display="flex" flexDirection="column" justifyContent="center">
            <Checkbox
              id="checklist-item-completed-checkbox"
              data-testid="checklist-item-completed-checkbox"
              checked={isChecked}
              onChange={handleCheck}
              inputProps={{
                'aria-label': i18n.t({
                  id: 'checklist-item.completed',
                  message: 'Checklist item completed'
                })
              }}
            />
          </Box>

          <TextField
            id={`checklist-item-${item.id}`}
            placeholder={i18n.t({
              id: 'checklist-item.placeholder',
              message: 'Checklist item'
            })}
            value={title}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setTitle(event.target.value);
            }}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            variant="standard"
            fullWidth
            multiline
            InputProps={{
              disableUnderline: true,
              sx: {
                mt: '5px',
                ...(isFocused && {
                  px: 1.5,
                  border: '1px solid',
                  borderColor: 'rgba(255, 119, 14, 0.5)',
                  borderRadius: '4px'
                })
              },
            }}
            inputRef={inputRef}
          />
        </Stack>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
        >
          {isCurrentDay && item.frequency === ItemFrequency.DAILY && (
            <Box className="daily-recurrence-chip">
              <Chip
                size="small"
                icon={<RepeatIcon />}
                label={i18n.t({ id: 'checklist-item.daily', message: 'Daily' })}
                sx={{
                  mr: 1,
                  borderRadius: '4px',
                  padding: '4px 8px 4px 6px'
                }}
              />
            </Box>
          )}
          <Tooltip
            title={
              i18n.t({
                id: 'checklist-item.checklist-options',
                message: 'Checklist Options'
              })
            }
          >
            <IconButton
              id="checklist-item-menu-button"
              sx={{ height: 25, width: 25 }}
              onClick={(event: MouseEvent<HTMLElement>) => {
                analytics.track('Click', {
                  element_id: 'checklist-item-menu-button',
                  parent_id: 'Checklists',
                  type: 'BUTTON'
                });
                setMenuAnchorEl(event.currentTarget);
              }}
            >
              <MoreHorizIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Stack>

      <Menu
        id="checklist-item-options-menu"
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={() => setMenuAnchorEl(null)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        elevation={2}
      >
        {isCurrentDay && (
          <MenuItem
            id="checklist-item-recurrence-button"
            onClick={async () => {
              analytics.track('Click', {
                element_id: 'checklist-item-recurrence-button',
                parent_id: 'Checklists',
                type: 'BUTTON',
                context: {
                  frequency: item.frequency === ItemFrequency.DAILY ? ItemFrequency.NONE : ItemFrequency.DAILY,
                  title,
                  selectedYear: selectedDate.format('YYYY'),
                  selectedMonth: selectedDate.format('MM'),
                  selectedDate: selectedDate.format('DD')
                }
              });
              await handleChangeRecurrence(
                item.frequency === ItemFrequency.DAILY ? ItemFrequency.NONE : ItemFrequency.DAILY
              );
            }}
            selected={item?.frequency === ItemFrequency.DAILY}
          >
            <RepeatIcon sx={{ mr: 1 }} />
            <Trans id="checklist-item.recurrence.daily">Repeat Daily</Trans>
          </MenuItem>
        )}
        <MenuItem
          id="checklist-item-delete-button"
          onClick={handleDelete}
          sx={{
            color: (theme) => theme.palette.error.main
          }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          <Trans id="checklist-item.delete">Delete</Trans>
        </MenuItem>
      </Menu>
      <ChecklistEditDialog
        isOpen={editDialogOpen}
        onSave={handleEditDialogSave}
        onClose={() => setEditDialogOpen(false)}
      />
      <ChecklistDeleteDialog
        isOpen={deleteDialogOpen}
        onSave={handleDeleteDialogSave}
        onClose={() => setDeleteDialogOpen(false)}
      />
    </>
  );
}
