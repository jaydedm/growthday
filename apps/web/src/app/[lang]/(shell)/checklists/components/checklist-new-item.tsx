'use client';

import { useState, ChangeEvent, KeyboardEvent } from 'react';
import { Trans } from '@lingui/macro';
import { v4 } from 'uuid';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
import { useCreateChecklistItem } from '@/api/checklists/use-checklist-item';
import {
  useCreateChecklist,
  useUpdateChecklist,
  useGetChecklist
} from '@/api/checklists/use-checklist';
import { ItemFrequency, DayOfWeek } from '@/__generated__/API';

type InputPropsType = TextFieldProps['InputProps'] & {
  endAdornment?: React.ReactNode;
  maxLength?: number;
};

type ChecklistNewItemProps = {
  order: number;
};

export function ChecklistNewItem({ order }: ChecklistNewItemProps) {
  const selectedDate = calendarStore.use.selectedDate();
  const [title, setTitle] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);
  const { mutateAsync: createChecklistItem } = useCreateChecklistItem();
  const { data: checklist, isLoading } = useGetChecklist(selectedDate.format('YYYY-MM-DD'));
  const { mutateAsync: createChecklist } = useCreateChecklist();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();

  const handleCreate = async () => {
    try {
      analytics.track('Click', {
        element_id: 'checklist-new-item-save-button',
        type: 'BUTTON'
      });
      setTitle('');
      setChecked(false);

      const userId = authStore.get.userId();

      if (userId) {
        const newChecklistItem = await createChecklistItem({
          id: v4(),
          owner: userId,
          title,
          date: selectedDate.format('YYYY-MM-DD'),
          frequency: ItemFrequency.NONE,
          weekday: DayOfWeek.NONE
        });
        if (newChecklistItem && !isLoading) {
          if (checklist) {
            const updatedItems = [
              ...checklist.items,
              {
                itemId: newChecklistItem.id,
                completed: false,
                deleted: false
              }
            ];
            const updatedChecklist = await updateChecklist({
              ...checklist,
              items: updatedItems
            });
          } else {
            const newChecklist = await createChecklist({
              owner: userId,
              date: selectedDate.format('YYYY-MM-DD'),
              items: [
                {
                  itemId: newChecklistItem.id,
                  completed: false,
                  deleted: false
                }
              ]
            });
          }
        }
      }
    } catch (e) {
      console.log('update error: ', e);
    }
  };

  const inputProps: InputPropsType = {
    disableUnderline: true,
    maxLength: 300,
    sx: { paddingTop: title.length > 0 ? '5px' : '9px' },
  } as const;

  // Add a save button as the end adornment if the title length is greater than 0
  if (title.length > 0) {
    inputProps.endAdornment = (
      <Button
        id="checklist-new-item-save-button"
        variant="contained"
        size="small"
        onClick={handleCreate}
        disabled={isLoading}
      >
        <Trans id="checklist-new-item.save">Save</Trans>
      </Button>
    );
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' && title.trim()) {
      event.preventDefault();
      handleCreate();
    }
  };

  /**
  * Limit characters to 300.
  * onPaste event is been overwritten by onChange event
  */
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // clearing white spaces prevents the use of space, handle change is use on every keystroke
    let newTitle = event.target.value;
    if (newTitle.length > (inputProps.maxLength || 300)) {
      newTitle = newTitle.substring(0, inputProps.maxLength || 300);
      newTitle = newTitle.trim();
    }
    setTitle(newTitle);
  };

  return (
    <Stack>
      <Checkbox
        id="checklist-new-item-completed-checkbox"
        checked={checked}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          analytics.track('Click', {
            element_id: 'checklist-new-item-completed-checkbox',
            type: 'CHECKBOX',
            checked: event.target.checked
          });
          setChecked(event.target.checked);
        }}
        disabled
      />
      <TextField
        id={`new-checklist-item-input-${order}`}
        placeholder={`Task Item #${order}`}
        value={title}
        autoComplete="off"
        fullWidth
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        variant="standard"
        sx={{ pt: '1px', display: 'flex' }}
        InputProps={inputProps}
        disabled={!authStore.useTracked.isSignedIn()}
      />
    </Stack>
  );
}
