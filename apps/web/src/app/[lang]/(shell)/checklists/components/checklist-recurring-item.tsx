'use client';

import { ChangeEvent, MouseEvent, useState } from 'react';
import { v4 } from 'uuid';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { DayOfWeek, ItemFrequency } from '@/__generated__/API';
import {
  useCreateChecklistItem,
  useUpdateChecklistItem
} from '@/api/checklists/use-checklist-item';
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
import { calendarStore } from '@/stores/calendar-store';

export type ChecklistRecurringItemProps = {
  list?: Checklist;
  listItem?: ChecklistChildItem;
  item: ChecklistItem;
};

export function ChecklistRecurringItem({
  // list,
  listItem,
  item,
}: ChecklistRecurringItemProps) {
  const selectedDate = calendarStore.use.selectedDate();
  const [hidden, setHidden] = useState<boolean>(false);
  const [textInputDisabled, setTextInputDisabled] = useState<boolean>(false);
  const [title, setTitle] = useState<string>(item.title);
  const [recurrenceAnchorEl, setRecurrenceAnchorEl] =
    useState<null | HTMLElement>(null);
  const [deleteAnchorEl, setDeleteAnchorEl] = useState<null | HTMLElement>(
    null
  );
  const { i18n } = useLingui();
  const { mutateAsync: createChecklist } = useCreateChecklist();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();
  const { mutateAsync: updateChecklistItem } = useUpdateChecklistItem();
  const { mutateAsync: createChecklistItem } = useCreateChecklistItem();
  const { data: checklistData, isLoading } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));

  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    const userId = authStore.get.userId();
    const selectedDate = calendarStore.get.selectedDate();
    if (userId) {

      if (!checklistData) {
        // create checklist with reference to origin checklist item
        await createChecklist({
          owner: userId,
          date: selectedDate.format('YYYY-MM-DD'),
          items: [
            {
              itemId: item.id,
              completed: event.target.checked,
              deleted: false
            }
          ]
        });
      }
      if (checklistData) {
        // update existing checklist with reference to checklist item
        const updatedListItems = checklistData.items.map(childItem => {
          return childItem.itemId === item.id ? {
            itemId: item.id,
            completed: event.target.checked,
            deleted: false
          } : childItem;
        });
        await updateChecklist({
          ...checklistData,
          items: updatedListItems
        })
      }
    }
  };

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

  const handleTitleChange =
    async (event: ChangeEvent<HTMLInputElement>) => {
      setHidden(true);
      if (event.target.value.length >= 1) {
        setTextInputDisabled(true);
      }
      const userId = authStore.get.userId();
      if (userId) {
        const newChecklistItem = await createAndFocusOnNewChecklistItem(event.target.value);
        if (checklistData) {
          // update checklist
          const updatedListItems = checklistData.items.map(childItem => {
            return childItem.itemId === item.id ? {
              itemId: item.id,
              completed: false,
              deleted: true
            } : childItem
          });
          if (newChecklistItem) {
            updatedListItems.push({
              itemId: newChecklistItem.id,
              completed: false,
              deleted: false
            });
          }
          await updateChecklist({ ...checklistData, items: updatedListItems });
        } else {
          // create checklist
          const childItems = [
            {
              itemId: item.id,
              completed: false,
              deleted: true
            }
          ]
          if (newChecklistItem) {
            childItems.push({
              itemId: newChecklistItem.id,
              completed: false,
              deleted: false
            })
          }
          await createChecklist({
            owner: userId,
            date: selectedDate.format('YYYY-MM-DD'),
            items: childItems
          })
        }
      }
    };

  const handleDelete = async () => {
    const userId = authStore.get.userId();
    const selectedDate = calendarStore.get.selectedDate();
    if (userId) {
      if (!checklistData) {
        // create checklist with reference to soft deleted origin checklist item
        await createChecklist({
          owner: userId,
          date: selectedDate.format('YYYY-MM-DD'),
          items: [
            {
              itemId: item.id,
              completed: false,
              deleted: true
            }
          ]
        });
      }
      if (checklistData) {
        const updatedListItems = checklistData.items.map(childItem => {
          return childItem.itemId === item.id ? {
            itemId: item.id,
            completed: childItem.completed,
            deleted: true
          } : childItem;
        });
        await updateChecklist({
          ...checklistData,
          items: updatedListItems
        });
      }
    }
  };

  if (hidden) return null;

  return (
    <>
      <Stack>
        <Checkbox
          id="checklist-item-completed-checkbox"
          data-testid="checklist-item-completed-checkbox"
          checked={listItem?.completed ?? false}
          onChange={handleCheck}
          inputProps={{
            'aria-label': i18n.t({
              id: 'checklist-item.completed',
              message: 'Checklist item completed'
            })
          }}
        />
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
          variant="standard"
          sx={{ pt: '4px', display: 'flex' }}
          fullWidth
          multiline
          disabled={isLoading || textInputDisabled}
          InputProps={{
            disableUnderline: true,
            sx: { paddingTop: '5px' },
            endAdornment: (
              <Box
                display="flex"
                flexDirection="row"
                width={25}
                justifyContent="space-between"
                alignItems="center"
              >
                <Tooltip
                  title={
                    i18n.t({
                      id: 'checklist-item.delete',
                      message: 'Delete'
                    })
                  }
                >
                  <IconButton
                    id="checklist-item-delete-menu-button"
                    sx={{ height: 25, width: 25 }}
                    onClick={(event: MouseEvent<HTMLElement>) => {
                      analytics.track('Click', {
                        element_id: 'checklist-item-delete-menu-button',
                        type: 'BUTTON'
                      });
                      setDeleteAnchorEl(event.currentTarget);
                    }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            )
          }}
        />
      </Stack>
      <Menu
        id="checklist-item-delete-menu"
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
        >
          <Trans id="checklist-item.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </>
  );
}
