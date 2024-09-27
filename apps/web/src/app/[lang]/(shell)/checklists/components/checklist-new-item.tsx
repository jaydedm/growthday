'use client';

import { useState, ChangeEvent, KeyboardEvent } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { v4 } from 'uuid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
import { ItemFrequency, DayOfWeek } from '@/__generated__/API';
import { useCombinedChecklistItems } from '@/api/checklists/use-combined-checklist-items';

/**
 * Extending the text field input properties to accept an additional maxlength property.
 */
type InputPropsType = TextFieldProps['InputProps'] & {
  maxLength?: number;
};

/**
 * Input properties for the ChecklistNewItem component.
 */
type ChecklistNewItemProps = {
  order: number;
};

/**
 * A placeholder new checklist item.
 */
export function ChecklistNewItem({ order }: ChecklistNewItemProps) {
  const selectedDate = calendarStore.use.selectedDate();
  const [title, setTitle] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const { i18n } = useLingui();
  const { create } = useCombinedChecklistItems();

  /**
   * Input properties specific to the text input, rather than it's MUI TextField component wrapper.
   */
  const inputProps: InputPropsType = {
    disableUnderline: true,
    maxLength: 300,
    sx: {
      mt: '5px',
      ...(isFocused && {
        px: 1.5,
        border: '1px solid',
        borderColor: 'rgba(255, 119, 14, 0.5)'
      })
    },
  } as const;

  const handleCreate = async () => {
    if (title.length > 0) {
      analytics.track('Click', {
        element_id: 'checklist-new-item-save-button',
        parent_id: 'Checklists',
        type: 'BUTTON',
        context: {
          title,
          selectedYear: selectedDate.format('YYYY'),
          selectedMonth: selectedDate.format('MM'),
          selectedDate: selectedDate.format('DD')
        }
      });
      setTitle('');
      setChecked(false);

      const userId = authStore.get.userId();
      if (userId) {
        await create({
          id: v4(),
          owner: userId,
          title,
          date: selectedDate.format('YYYY-MM-DD'),
          frequency: ItemFrequency.NONE,
          weekday: DayOfWeek.NONE
        });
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
      (event.target as HTMLElement).blur();
    }
  };

  /**
   * Handle text input value change event.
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
      await handleCreate();
    }
  };

  return (
    <Stack>

      <Box display="flex" flexDirection="column" justifyContent="center">
        <Checkbox
          id="checklist-new-item-completed-checkbox"
          checked={checked}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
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
            setChecked(event.target.checked);
          }}
          disabled
        />
      </Box>

      <TextField
        id={`new-checklist-item-input-${order}`}
        placeholder={i18n.t({ id: 'checklist-item.task-item', message: 'Task Item' })}
        value={title}
        autoComplete="off"
        fullWidth
        multiline
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        variant="standard"
        InputProps={inputProps}
        disabled={!authStore.useTracked.isSignedIn()}
      />

      {/* If the text input has any characters added, show the save button */}
      {title.length > 0 && (
        <Box display="flex" flexDirection="column" justifyContent="center">
          <Button
            id="checklist-new-item-save-button"
            variant="contained"
            size="small"
            onClick={handleCreate}
          >
            <Trans id="checklist-new-item.save">Save</Trans>
          </Button>
        </Box>
      )}

    </Stack>
  );
}
