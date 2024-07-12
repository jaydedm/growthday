'use client';

import { ChangeEvent, MouseEvent, useState } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { useDebounceCallback } from 'usehooks-ts';
import { ChecklistItem } from '@/api/checklist/types';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LoopIcon from '@mui/icons-material/Loop';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { listChecklistItemsQueryKey } from '@/api/checklist/query-options';
import { useCalendarStore } from '@/stores/calendar-store';
import { useUpdateChecklistItem } from '@/api/checklist/update';
import { useDeleteChecklistItem } from '@/api/checklist/delete';
import { ItemFrequency } from '@/__generated__/API';
import { useQueryClient } from '@tanstack/react-query';
import { authStore } from '@/stores/auth-store';

/**
 * Props for the ChecklistItemListItem component.
 *
 * @property {ChecklistItem} item - The ChecklistItem item to be displayed.
 */
export type ChecklistItemListItemProps = {
  item: ChecklistItem;
};

/**
 * Component for displaying and interacting with a single ChecklistItem item in the ChecklistItem list.
 *
 * @param {ChecklistItemListItemProps} props - The props for the ChecklistItemListItem component.
 * @returns {JSX.Element} The ChecklistItem component.
 */
export function ChecklistItemRow({
  item,
}: ChecklistItemListItemProps): JSX.Element {
  const { selectedDate } = useCalendarStore();
  const [title, setTitle] = useState<string>(item.title);
  const [recurrenceAnchorEl, setRecurrenceAnchorEl] =
    useState<null | HTMLElement>(null);
  const [deleteAnchorEl, setDeleteAnchorEl] = useState<null | HTMLElement>(
    null
  );
  const queryKey = listChecklistItemsQueryKey({
    filter: {
      and: [
        {
          date: {
            eq: selectedDate.toISOString(),
          },
        },
        {
          owner: {
            eq: authStore.get.userId(),
          },
        },
      ],
    },
  });
  const { mutateAsync: updateChecklistItem } = useUpdateChecklistItem(queryKey);
  const { mutateAsync: deleteChecklistItem } = useDeleteChecklistItem(queryKey);
  const { i18n } = useLingui();
  const queryClient = useQueryClient();

  /**
   * Handle the completion status change of the ChecklistItem.
   *
   * @param {ChangeEvent<HTMLInputElement>} event - The change event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    analytics.track('Click', {
      element_id: 'ChecklistItem-completed-checkbox',
      type: 'CHECKBOX',
      checked: event.target.checked,
    });
    // TODO(nealme): fixme
    //await updateChecklistItem({
    //  id: ChecklistItem!.id,
    //  completed: event.target.checked,
    //});
  };

  /**
   * Handle the title change of the ChecklistItem with debouncing.
   *
   * @param {ChangeEvent<HTMLInputElement>} event - The change event.
   */
  const handleChange = useDebounceCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      if (item) {
        try {
          // TODO(nealme): fixme
          // await updateChecklistItem({
          //   ...ChecklistItem,
          //   title: event.target.value,
          //   frequency: ChecklistItem.frequency as ItemFrequency,
          //   completed: ChecklistItem.completed as boolean | undefined,
          //   weekday: ChecklistItem.weekday as number | undefined,
          //   owner: ChecklistItem.owner as any,
          //  });
        } catch (e) {
          console.log('update error: ', e);
        }
      }
    },
    1000
  );

  /**
   * Handle the deletion of the ChecklistItem.
   */
  const handleDelete = async () => {
    if (item) {
      try {
        await deleteChecklistItem({ id: item.id });
      } catch (e) {
        console.log('delete error: ', e);
      }
    }
  };

  /**
   * Handle the recurrence change of the ChecklistItem.
   *
   * @param {ItemFrequency} frequency - The new frequency of the ChecklistItem.
   */
  const handleChangeRecurrence = async (frequency: ItemFrequency) => {
    setRecurrenceAnchorEl(null);
    // TODO(nealme): fixme
    //await updateChecklistItem({
    //  id: ChecklistItem!.id,
    //  frequency,
    //  weekday: frequency === ItemFrequency.WEEKLY ? selectedDate.day() : -1,
    //});
  };

  const hasRecurrence = [ItemFrequency.WEEKLY, ItemFrequency.DAILY].includes(
    item.frequency as ItemFrequency
  );

  return (
    <>
      <Stack>
        <Checkbox
          id="ChecklistItem-completed-checkbox"
          data-testid="ChecklistItem-completed-checkbox"
          // TODO(nealme): fixme
          //checked={ChecklistItem?.completed ?? false}
          onChange={handleCheck}
          inputProps={{
            'aria-label': i18n.t({
              id: 'ChecklistItem-item.completed',
              message: 'ChecklistItem item completed',
            }),
          }}
        />
        <TextField
          placeholder={i18n.t({
            id: 'ChecklistItem-item.placeholder',
            message: 'ChecklistItem item',
          })}
          value={title}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setTitle(event.target.value);
            handleChange(event);
          }}
          variant="standard"
          sx={{ display: 'flex' }}
          fullWidth
          InputProps={{
            disableUnderline: true,
            sx: { paddingTop: '5px' },
          }}
        />
        <IconButton
          data-testid="ChecklistItem-recurrence-menu-button"
          id="ChecklistItem-recurrence-menu-button"
          sx={{ height: 20, width: 20 }}
          onClick={(event: MouseEvent<HTMLElement>) => {
            analytics.track('Click', {
              element_id: 'ChecklistItem-recurrence-menu-button',
              type: 'BUTTON',
            });
            setRecurrenceAnchorEl(event.currentTarget);
          }}
        >
          <LoopIcon
            sx={{
              color: (theme) =>
                hasRecurrence ? theme.palette.secondary.main : 'inherit',
            }}
          />
        </IconButton>
        <IconButton
          data-testid="ChecklistItem-delete-menu-button"
          id="ChecklistItem-delete-menu-button"
          sx={{ height: 20, width: 20 }}
          onClick={(event: MouseEvent<HTMLElement>) => {
            analytics.track('Click', {
              element_id: 'ChecklistItem-delete-menu-button',
              type: 'BUTTON',
            });
            setDeleteAnchorEl(event.currentTarget);
          }}
        >
          <DeleteIcon />
        </IconButton>
      </Stack>
      <Menu
        id="ChecklistItem-recurrence-menu"
        anchorEl={recurrenceAnchorEl}
        open={Boolean(recurrenceAnchorEl)}
        onClose={() => setRecurrenceAnchorEl(null)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        elevation={2}
      >
        <MenuItem
          id="ChecklistItem-recurrence-single-button"
          data-testid="ChecklistItem-recurrence-single-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'ChecklistItem-recurrence-single-button',
              type: 'BUTTON',
            });
            // TODO(nealme): fixme
            //await handleChangeRecurrence(ItemFrequency.SINGLE);
          }}
          // TODO(nealme): fixme
          //selected={ChecklistItem?.frequency === ItemFrequency.SINGLE}
        >
          <Trans id="ChecklistItem.single">Does not repeat</Trans>
        </MenuItem>
        <MenuItem
          id="ChecklistItem-recurrence-daily-button"
          data-testid="ChecklistItem-recurrence-daily-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'ChecklistItem-recurrence-daily-button',
              type: 'BUTTON',
            });
            await handleChangeRecurrence(ItemFrequency.DAILY);
          }}
          selected={item?.frequency === ItemFrequency.DAILY}
        >
          <Trans id="ChecklistItem.daily">Repeat Daily</Trans>
        </MenuItem>
        <MenuItem
          id="ChecklistItem-recurrence-weekly-button"
          data-testid="ChecklistItem-recurrence-weekly-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'ChecklistItem-recurrence-weekly-button',
              type: 'BUTTON',
            });
            await handleChangeRecurrence(ItemFrequency.WEEKLY);
          }}
          selected={item?.frequency === ItemFrequency.WEEKLY}
        >
          <Trans id="ChecklistItem.weekly">Repeat Weekly</Trans>
        </MenuItem>
      </Menu>
      <Menu
        id="ChecklistItem-delete-menu"
        anchorEl={deleteAnchorEl}
        open={Boolean(deleteAnchorEl)}
        onClose={() => setDeleteAnchorEl(null)}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        elevation={2}
      >
        <MenuItem
          id="ChecklistItem-delete-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'ChecklistItem-delete-button',
              type: 'BUTTON',
            });
            setDeleteAnchorEl(null);
            await handleDelete();
          }}
        >
          <Trans id="ChecklistItem.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </>
  );
}
