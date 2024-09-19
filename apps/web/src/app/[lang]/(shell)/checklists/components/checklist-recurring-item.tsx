'use client';

import { ChangeEvent, MouseEvent, useState } from 'react';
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
import { useCreateChecklistItem } from '@/api/checklists/use-checklist-item';
import {
  useCreateChecklist,
  useGetChecklist,
  useUpdateChecklist
} from '@/api/checklists/use-checklist';
import {
  Checklist,
  ChecklistItem,
  ChecklistChildItem
} from '@/api/checklists/types';
import { authStore } from '@/stores/auth-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { calendarStore } from '@/stores/calendar-store';
import { checklistCelebrationModalStore } from '@/stores/checklist-celebration-modal-store';
import {
  CHECKLIST_ITEM_ACTIVE_MIN,
  CHECKLIST_ITEM_CELEBRATION_MIN
} from '../constants';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Input properties for the ChecklistRecurringItem component.
 */
export type ChecklistRecurringItemProps = {
  item: ChecklistItem;
};

/**
 * A recurring checklist item.
 */
export function ChecklistRecurringItem({
  item,
}: ChecklistRecurringItemProps) {
  const selectedDate = calendarStore.use.selectedDate();
  const isCurrentDay = selectedDate.isSame(dayjs.tz(), 'day');
  const [hidden, setHidden] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [textInputDisabled, setTextInputDisabled] = useState<boolean>(false);
  const [title, setTitle] = useState<string>(item.title);
  const [deleteAnchorEl, setDeleteAnchorEl] = useState<null | HTMLElement>(
    null
  );
  const { i18n } = useLingui();
  const { mutateAsync: createChecklist } = useCreateChecklist();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();
  const { mutateAsync: createChecklistItem } = useCreateChecklistItem();
  const {
    data: checklistData,
    isLoading
  } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));
  const checklist = checklistData && checklistData.length ? checklistData[0] : undefined;
  const checklistChildItem = checklist ? checklist.items.find(childItem => childItem.itemId === item.id) : undefined;

  /**
   * Handle the checkbox checked/unchecked event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    const userId = authStore.get.userId();
    const selectedDate = calendarStore.get.selectedDate();
    if (userId) {

      if (!checklist) {
        // create checklist with reference to origin checklist item
        await createChecklist({
          owner: userId,
          date: selectedDate.format('YYYY-MM-DD'),
          items: [
            {
              itemId: item.id,
              completed: event.target.checked,
              deleted: false,
              order: 1
            }
          ],
          started: event.target.checked === true,
          completed: false
        });
      }
      if (checklist) {
        // update existing checklist with reference to checklist item
        const listItemExists = checklist.items.some(childItem => childItem.itemId === item.id);
        const updatedListItems = listItemExists
          ? checklist.items.map(childItem => {
            return childItem.itemId === item.id ? {
              itemId: item.id,
              completed: event.target.checked,
              deleted: false,
              order: 1
            } : childItem;
          })
          : [
            ...checklist.items,
            {
              itemId: item.id,
              completed: event.target.checked,
              deleted: false,
              order: 1
            }
          ];

        const updatedChecklist = { ...checklist, items: updatedListItems };

        // get count of how many checklist items are completed
        let checklistItemsCompleted = checklist.items.filter(item => item.completed).length;
        event.target.checked ? checklistItemsCompleted++ : checklistItemsCompleted--;

        // if zero checklist items are completed, checklist.started is set to false
        if (checklistItemsCompleted === 0) {
          updatedChecklist.started = false;
        }

        // if one checklist item is completed, checklist.started is set to true
        if (checklistItemsCompleted === CHECKLIST_ITEM_ACTIVE_MIN) {
          updatedChecklist.started = true;
        }

        // if checked as completed
        if (event.target.checked) {
          // if three checklist items are complete, and the checklist is not completed, 
          // checklist.completed is set to true
          if (
            checklistItemsCompleted === CHECKLIST_ITEM_CELEBRATION_MIN
            && updatedChecklist.completed === false
          ) {
            updatedChecklist.completed = true;
            checklistCelebrationModalStore.set.isOpen(true);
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

        await updateChecklist(updatedChecklist);
      }
    }
  };

  /**
   * Creates a new checklist item, and shifts focus to the created ChecklistListItem component text input,
   * then moves the cursor to the end of the input text.
   */
  const createAndFocusOnNewChecklistItem = async (title: string) => {
    const userId = authStore.get.userId();
    if (userId) {
      // create a new checklist item replacing the recurring checklist item
      const newChecklistItem = await createChecklistItem({
        owner: userId,
        id: v4(),
        title,
        date: selectedDate.format('YYYY-MM-DD'),
        frequency: ItemFrequency.NONE,
        weekday: DayOfWeek.NONE
      });
      // shift focus to the new checklist item at the end of the text
      if (newChecklistItem) {
        const newChecklistTextInput = document.getElementById(`checklist-item-${newChecklistItem.id}`) as HTMLInputElement;
        if (newChecklistTextInput) {
          newChecklistTextInput.focus();
          const length = newChecklistTextInput.value.length;
          newChecklistTextInput.setSelectionRange(length, length);
        }
      }
      return newChecklistItem;
    }
  }

  /**
   * Handle change of input text.
   * Expected behavior is that a new checklist item will be created,
   * and the current recurring instance will be soft deleted.
   */
  const handleTitleChange =
    async (event: ChangeEvent<HTMLInputElement>) => {
      setHidden(true);
      if (event.target.value.length >= 1) {
        setTextInputDisabled(true);
      }
      const userId = authStore.get.userId();
      if (userId) {
        const newChecklistItem = await createAndFocusOnNewChecklistItem(event.target.value);
        if (checklist) {
          // update checklist
          const updatedListItems = checklist.items.map(childItem => {
            return childItem.itemId === item.id ? {
              itemId: item.id,
              completed: false,
              deleted: true,
              order: 1
            } : childItem
          });
          if (newChecklistItem) {
            updatedListItems.push({
              itemId: newChecklistItem.id,
              completed: false,
              deleted: false,
              order: 1
            });
          }
          await updateChecklist({ ...checklist, items: updatedListItems });
        } else {
          // create checklist
          const childItems = [
            {
              itemId: item.id,
              completed: false,
              deleted: true,
              order: 1
            }
          ]
          if (newChecklistItem) {
            childItems.push({
              itemId: newChecklistItem.id,
              completed: false,
              deleted: false,
              order: 1
            })
          }
          await createChecklist({
            owner: userId,
            date: selectedDate.format('YYYY-MM-DD'),
            items: childItems,
            started: false,
            completed: false
          })
        }
      }
    };

  /**
   * Handle soft deletion of a checklist item.
   */
  const handleDelete = async () => {
    const userId = authStore.get.userId();
    const selectedDate = calendarStore.get.selectedDate();
    if (userId) {
      if (!checklist) {
        // create checklist with reference to soft deleted origin checklist item
        await createChecklist({
          owner: userId,
          date: selectedDate.format('YYYY-MM-DD'),
          items: [
            {
              itemId: item.id,
              completed: false,
              deleted: true,
              order: 1
            }
          ],
          started: false,
          completed: false
        });
      }
      if (checklist) {
        const listItemExists = checklist.items.some(childItem => childItem.itemId === item.id);

        const updatedListItems = listItemExists
          ? checklist.items.map(childItem => {
            return childItem.itemId === item.id ? {
              itemId: item.id,
              completed: childItem.completed,
              deleted: true,
              order: 1
            } : childItem;
          })
          : [
            ...checklist.items,
            {
              itemId: item.id,
              completed: false,
              deleted: true,
              order: 1
            }
          ];
        await updateChecklist({
          ...checklist,
          items: updatedListItems
        });
      }
    }
  };

  /**
   * Handle the text input focus event.
   */
  const handleFocus = () => {
    setIsFocused(true);
  };

  /**
   * Handle the text input blur event.
   */
  const handleBlur = () => {
    setIsFocused(false);
  };

  if (hidden) return null;

  return (
    <>
      <Stack>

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
          placeholder={i18n.t({
            id: 'checklist-item.placeholder',
            message: 'Checklist item'
          })}
          value={title}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setTitle(event.target.value);
            handleTitleChange(event);
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          variant="standard"
          fullWidth
          multiline
          disabled={isLoading || textInputDisabled}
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
        />

        <Box
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
        >
          {isCurrentDay && item.frequency === ItemFrequency.DAILY && (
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
                  type: 'BUTTON'
                });
                setDeleteAnchorEl(event.currentTarget);
              }}
            >
              <MoreHorizIcon />
            </IconButton>
          </Tooltip>
        </Box>

      </Stack>

      <Menu
        id="checklist-item-options-menu"
        anchorEl={deleteAnchorEl}
        open={Boolean(deleteAnchorEl)}
        onClose={() => setDeleteAnchorEl(null)}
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
        <MenuItem
          id="checklist-item-delete-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'checklist-item-delete-button',
              type: 'BUTTON'
            });
            setDeleteAnchorEl(null);
            await handleDelete();
          }}
          sx={{
            color: (theme) => theme.palette.error.main
          }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          <Trans id="checklist-item.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </>
  );
}
