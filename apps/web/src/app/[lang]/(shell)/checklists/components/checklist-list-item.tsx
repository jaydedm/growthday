'use client';

import { ChangeEvent, MouseEvent, useState } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { useDebounceCallback } from 'usehooks-ts';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LoopIcon from '@mui/icons-material/Loop';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { ItemFrequency } from '@/__generated__/API';
import {
  useUpdateChecklistItem,
  useDeleteChecklistItem
} from '@/api/checklists/use-checklist-item';
import { useUpdateChecklist } from '@/api/checklists/use-checklist';
import {
  Checklist,
  ChecklistItem,
  ChecklistChildItem
} from '@/api/checklists/types';

export type ChecklistListItemProps = {
  list?: Checklist;
  listItem?: ChecklistChildItem;
  item: ChecklistItem;
};

export function ChecklistListItem({
  item,
  list,
  listItem
}: ChecklistListItemProps) {
  const [title, setTitle] = useState<string>(item.title);
  const [recurrenceAnchorEl, setRecurrenceAnchorEl] =
    useState<null | HTMLElement>(null);
  const [deleteAnchorEl, setDeleteAnchorEl] = useState<null | HTMLElement>(
    null
  );
  const { i18n } = useLingui();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();
  const { mutateAsync: updateChecklistItem } = useUpdateChecklistItem();
  const { mutateAsync: deleteChecklistItem } = useDeleteChecklistItem();

  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    if (list && listItem) {
      const updatedListItem: ChecklistChildItem = {
        ...listItem,
        completed: event.target.checked
      };
      const updatedListItems: ChecklistChildItem[] = list.items.map((el) =>
        el.itemId === updatedListItem.itemId ? updatedListItem : el
      );
      const updatedList: Checklist = { ...list, items: updatedListItems };
      await updateChecklist(updatedList);
    } else {
      console.log('no list or list item: ', list, listItem);
    }
  };

  const handleTitleChange = useDebounceCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      if (item) {
        await updateChecklistItem({ ...item, title: event.target.value });
      }
    },
    1000
  );

  const handleChangeRecurrence = async (frequency: ItemFrequency) => {
    setRecurrenceAnchorEl(null);
    if (item) {
      await updateChecklistItem({ ...item, frequency: frequency });
    }
  };

  const handleDelete = async () => {
    await deleteChecklistItem(item.id as any);
  };

  const hasRecurrence = [ItemFrequency.WEEKLY, ItemFrequency.DAILY].includes(
    (item.frequency || '') as ItemFrequency
  );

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
          sx={{ display: 'flex' }}
          fullWidth
          InputProps={{
            disableUnderline: true,
            sx: { paddingTop: '5px' },
            endAdornment: (
              <Box
                display="flex"
                flexDirection="row"
                width={60}
                justifyContent="space-between"
                alignItems="center"
              >
                <IconButton
                  id="checklist-item-recurrence-menu-button"
                  sx={{ height: 25, width: 25 }}
                  onClick={(event: MouseEvent<HTMLElement>) => {
                    analytics.track('Click', {
                      element_id: 'checklist-item-recurrence-menu-button',
                      type: 'BUTTON'
                    });
                    setRecurrenceAnchorEl(event.currentTarget);
                  }}
                >
                  <LoopIcon
                    sx={{
                      color: (theme) =>
                        hasRecurrence ? theme.palette.secondary.main : 'inherit'
                    }}
                  />
                </IconButton>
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
              </Box>
            )
          }}
        />
      </Stack>
      <Menu
        id="checklist-item-recurrence-menu"
        anchorEl={recurrenceAnchorEl}
        open={Boolean(recurrenceAnchorEl)}
        onClose={() => setRecurrenceAnchorEl(null)}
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
          id="checklist-item-no-recurrence-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'checklist-item-no-recurrence-button',
              type: 'BUTTON'
            });
            await handleChangeRecurrence(ItemFrequency.NONE);
          }}
          selected={item?.frequency === ItemFrequency.NONE}
        >
          <Trans id="checklist-item.recurrence.none">Does not repeat</Trans>
        </MenuItem>
        <MenuItem
          id="checklist-item-daily-recurrence-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'checklist-item-daily-recurrence-button',
              type: 'BUTTON'
            });
            await handleChangeRecurrence(ItemFrequency.DAILY);
          }}
          selected={item?.frequency === ItemFrequency.DAILY}
        >
          <Trans id="checklist-item.recurrence.daily">Repeat Daily</Trans>
        </MenuItem>
        <MenuItem
          id="checklist-item-weekly-recurrence-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'checklist-item-weekly-recurrence-button',
              type: 'BUTTON'
            });
            await handleChangeRecurrence(ItemFrequency.WEEKLY);
          }}
          selected={item?.frequency === ItemFrequency.WEEKLY}
        >
          <Trans id="checklist-item.recurrence.weekly">Repeat Weekly</Trans>
        </MenuItem>
      </Menu>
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
