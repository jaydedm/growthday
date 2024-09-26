'use client';

import { ChangeEvent, KeyboardEvent, MouseEvent, useState, useRef } from 'react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { v4 } from 'uuid';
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
import { DayOfWeek, ItemFrequency } from '@/__generated__/API';
import {
  useCreateChecklistItem,
  useUpdateChecklistItem,
} from '@/api/checklists/use-checklist-item';
import {
  useUpdateChecklist,
  useGetChecklist
} from '@/api/checklists/use-checklist';
import {
  Checklist,
  ChecklistItem,
  ChecklistChildItem
} from '@/api/checklists/types';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { checklistCelebrationDialogStore } from '@/stores/checklist-celebration-dialog-store';
import { ChecklistEditDialog } from './checklist-edit-dialog';
import { ChecklistDeleteDialog } from './checklist-delete-dialog';
import { ChecklistDialogOption } from '../types';
import {
  CHECKLIST_ITEM_ACTIVE_MIN,
  CHECKLIST_ITEM_CELEBRATION_MIN
} from '../constants';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Input properties for the ChecklistListItemProps component.
 */
export type ChecklistListItemProps = {
  item: ChecklistItem;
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
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [menuAnchorEl, setMenuAnchorEl] =
    useState<null | HTMLElement>(null);
  const { i18n } = useLingui();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();
  const { mutateAsync: createChecklistItem } = useCreateChecklistItem();
  const { mutateAsync: updateChecklistItem } = useUpdateChecklistItem();
  const { data: checklistData } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));
  const checklist = checklistData ? checklistData[0] : undefined;
  const checklistChildItem = checklist ? checklist.items.find(childItem => childItem.itemId === item.id) : undefined;

  /**
   * Handle the checkbox checked/unchecked event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    if (checklist && checklistChildItem) {
      analytics.track('Click', {
        element_id: 'checklist-item-completed-checkbox',
        parent_id: 'Checklists',
        type: 'CHECKBOX',
        context: {
          checked: event.target.checked,
          title,
          selectedYear: selectedDate.format('YYYY'),
          selectedMonth: selectedDate.format('MM'),
          selectedDate: selectedDate.format('DD')
        }
      });
      
      // create an updated checklist items array element
      const updatedListItem: ChecklistChildItem = {
        ...checklistChildItem,
        completed: event.target.checked
      };

      // create an updated checklist items array
      const updatedListItems: ChecklistChildItem[] = checklist.items.map((el) =>
        el.itemId === updatedListItem.itemId ? updatedListItem : el
      );

      // create an updated checklist
      let updatedList: Checklist = { ...checklist, items: updatedListItems };

      // get count of how many checklist items are completed
      let checklistItemsCompleted = checklist.items.filter(item => item.completed).length;
      event.target.checked ? checklistItemsCompleted++ : checklistItemsCompleted--;

      // if zero checklist items are completed, checklist.started is set to false
      if (checklistItemsCompleted === 0) {
        updatedList.started = false;
      }

      // if one checklist item is completed, checklist.started is set to true
      if (checklistItemsCompleted === CHECKLIST_ITEM_ACTIVE_MIN) {
        updatedList.started = true;
      }

      // if checked is marked as completed
      if (event.target.checked) {
        // if three checklist items are complete, and the checklist is not completed, 
        // checklist.completed is set to true
        if (
          checklistItemsCompleted === CHECKLIST_ITEM_CELEBRATION_MIN
          && updatedList.completed === false
        ) {
          updatedList.completed = true;
          checklistCelebrationDialogStore.set.isOpen(true);
          analytics.track('Element Visible', {
            element_id: `checklist-celebration-dialog`,
            parent_id: 'Checklists',
            type: 'MODAL'
          });
        } else {
          snackbarStore.set.create(
            'success',
            i18n.t({
              id: 'checklist-item.task-completed',
              message: 'Awesome effort! Task completed!'
            })
          );
        }
      }

      await updateChecklist(updatedList);
    }
  };

  /**
   * Save changes to title.
   */
  const saveTitle = async () => {
    if (item) {
      await updateChecklistItem({ ...item, title });
    }
  };

  /**
   * Handle change of checklist item recurrence between daily recurrence and no recurrence.
   */
  const handleChangeRecurrence = async (frequency: ItemFrequency) => {
    setMenuAnchorEl(null);
    if (item) {
      if ([ItemFrequency.NONE, ItemFrequency.DAILY].includes(frequency)) {
        await updateChecklistItem({
          ...item,
          frequency: frequency,
          weekday: DayOfWeek.NONE,
          endDate: frequency === ItemFrequency.NONE ? dayjs.tz().format('YYYY-MM-DD') : undefined
        });
        if (frequency === ItemFrequency.DAILY) {
          snackbarStore.set.create(
            'success',
            i18n.t({
              id: 'checklist-item.recurring-saved',
              message: 'Recurring task saved'
            })
          );
        }
      }
    }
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
      await softDeleteRecurrence();
      await updateChecklistItem({
        ...item,
        endDate: dayjs.tz().format('YYYY-MM-DD')
      });
    }

  };

  /**
   * Handle soft deletion of a checklist item.
   */
  const softDeleteRecurrence = async () => {
    const userId = authStore.get.userId();
    if (userId) {
      // define soft delete checklist.items array element
      const softDelete: ChecklistChildItem = {
        itemId: item.id,
        completed: false,
        deleted: true,
        order: 1
      }
      // if checklist exists, add soft delete reference
      let updatedListItems: ChecklistChildItem[] = [];
      if (checklist) {
        if (checklistChildItem) {
          updatedListItems = checklist.items.map(childItem => {
            return childItem.itemId === checklistChildItem.itemId
              ? { ...checklistChildItem, deleted: true }
              : childItem
          });
        } else {
          updatedListItems = [...checklist.items, softDelete];
        }
        return await updateChecklist({ ...checklist, items: updatedListItems });
      }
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
        await updateChecklistItem({
          ...item,
          title
        });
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
        await softDeleteRecurrence();
        break;
      case ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES:
        await softDeleteRecurrence();
        // set endDate on current checklist item
        await updateChecklistItem({ ...item, endDate: dayjs.tz().format('YYYY-MM-DD') });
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
          await softDeleteRecurrence();
          const newChecklistItem = await createChecklistItem({
            owner: userId,
            id: v4(),
            title,
            date: selectedDate.format('YYYY-MM-DD'),
            frequency: ItemFrequency.NONE,
            weekday: DayOfWeek.NONE
          });
          if (checklist) {
            const updatedListItems = [
              ...checklist.items,
              {
                itemId: newChecklistItem.id,
                completed: false,
                deleted: false,
                order: 1
              }
            ];
            await updateChecklist({ ...checklist, items: updatedListItems });
          }
          break;
        case ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES:
          await updateChecklistItem({ ...item, title });
          break;
      }
    }
    if (inputRef.current) {
      inputRef.current.blur();
    }
    setDeleteDialogOpen(false);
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
              checked={checklistChildItem?.completed ?? false}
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
