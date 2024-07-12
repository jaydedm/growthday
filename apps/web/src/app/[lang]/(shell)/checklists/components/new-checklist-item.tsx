'use client';

import { useState, ChangeEvent } from 'react';
import { useLingui } from '@lingui/react';
import { listChecklistItemsQueryKey } from '@/api/checklist/query-options';
import { useCalendarStore } from '@/stores/calendar-store';
import { useCreateChecklistItem } from '@/api/checklist/create';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { Trans } from '@lingui/macro';
import { authStore } from '@/stores/auth-store';

type InputPropsType = TextFieldProps['InputProps'] & {
  endAdornment?: React.ReactNode;
};

/**
 * Props for the NewChecklistItem component.
 *
 * @property {number} order - The order number of the new ChecklistItem.
 */
export type NewChecklistItemProps = {
  order: number;
};

/**
 * Component for creating a new ChecklistItem.
 *
 * @param {NewChecklistItemProps} props - The props for the NewChecklistItem component.
 * @returns {JSX.Element} The NewChecklistItem component.
 */
export function NewChecklistItem({
  order,
}: NewChecklistItemProps): JSX.Element {
  // Get the selected date from the calendar store
  const { selectedDate } = useCalendarStore();

  // Local state for the ChecklistItem title and completion status
  const [title, setTitle] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);

  // Generate the query key for listing ChecklistItems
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

  // Get the createChecklistItem mutation function
  const { mutateAsync: createChecklistItem } = useCreateChecklistItem(queryKey);

  // Get the i18n object for localized messages
  const { i18n } = useLingui();

  // Handler for creating a new ChecklistItem
  const handleCreate = async () => {
    try {
      analytics.track('Click', {
        element_id: 'new-ChecklistItem-save-button',
        type: 'BUTTON',
      });
      setTitle('');
      setChecked(false);
      const userId = authStore.get.userId();
      if (!userId) {
        throw new Error('User ID is required');
      }

      await createChecklistItem({
        owner: userId,
        title,
        date: selectedDate.toISOString(),
      });
    } catch (e) {
      console.log('update error: ', e);
    }
  };

  // Define input properties for the TextField component
  const inputProps: InputPropsType = {
    disableUnderline: true,
    sx: { paddingTop: '5px' },
  } as const;

  // Add a save button as the end adornment if the title length is greater than 1
  if (title.length > 1) {
    inputProps.endAdornment = (
      <Button
        id="new-ChecklistItem-save-button"
        data-testid="new-ChecklistItem-save-button"
        variant="text"
        size="small"
        onClick={handleCreate}
      >
        <Trans id="ChecklistItem.save">Save</Trans>
      </Button>
    );
  }

  return (
    <Stack>
      <Checkbox
        id="new-ChecklistItem-completed-checkbox"
        data-testid="new-ChecklistItem-completed-checkbox"
        checked={checked}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          analytics.track('Click', {
            element_id: 'new-ChecklistItem-completed-checkbox',
            type: 'CHECKBOX',
            checked: event.target.checked,
          });
          setChecked(event.target.checked);
        }}
        inputProps={{ 'aria-label': i18n.t('ChecklistItem.completed') }}
      />
      <TextField
        placeholder={`ChecklistItem item #${order}`}
        value={title}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setTitle(event.target.value);
        }}
        variant="standard"
        sx={{ display: 'flex' }}
        InputProps={inputProps}
      />
    </Stack>
  );
}
