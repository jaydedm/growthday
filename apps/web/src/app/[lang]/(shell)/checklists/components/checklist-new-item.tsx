'use client';

import { ChangeEvent, KeyboardEvent, useState, useMemo } from 'react';
import { v4 } from 'uuid';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { DayOfWeek, ItemFrequency } from '@/__generated__/API';
import { ChecklistItem } from '@/api/checklists/types';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import { useAuthStore } from '@/stores/auth-store-provider';
import { checklistStore } from '@/stores/checklist-store';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';
import { Entitlement } from '@/entitlements/enums';
dayjs.extend(utc);
dayjs.extend(timezone);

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
  onCreate: (input: ChecklistItem) => void;
};

export function ChecklistNewItem({ onCreate, order }: ChecklistNewItemProps) {
  const authStore = useAuthStore();
  const selectedDate = dayjs.tz(checklistStore.use.selectedDate());
  const [title, setTitle] = useState<string>('');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const { i18n } = useLingui();
  const isEditing = checklistStore.use.isEditing();
  const isSignedIn = authStore.useTracked.isSignedIn();

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: [
      Entitlement.MASTERY,
      Entitlement.PRO,
      Entitlement.STARTER
    ]
  });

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
    }
  } as const;

  const handleCreate = async () => {
    if (!isEntitled) {
      showUpsell();
    } else if (title.trim().length > 0) {
      analytics.track('Click', {
        element_id: 'checklist-new-item-save-button',
        parent_id: 'Checklists',
        type: 'BUTTON',
        context: {
          title,
          selected_year: selectedDate.format('YYYY'),
          selected_month: selectedDate.format('MM'),
          selected_date: selectedDate.format('DD')
        }
      });
      setTitle('');

      const userId = authStore.get.userId();
      if (userId) {
        await onCreate({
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
    if (!isEntitled) {
      event.preventDefault();
      showUpsell();
    } else if (event.key === 'Enter' && title.trim()) {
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
    checklistStore.set.isEditing(true);
  };

  /**
   * Handle the text input blur event.
   */
  const handleBlur = async () => {
    setIsFocused(false);
    if (title.length > 0) {
      await handleCreate();
    }
    checklistStore.set.isEditing(false);
  };

  const shouldDisableInput = useMemo(() => {
    return !isSignedIn || !isEntitled;
  }, [isSignedIn, isEntitled]);

  return (
    <Stack
      sx={[!isEntitled && { cursor: 'pointer' }]}
      onClick={(e) => {
        if (!isEntitled) {
          e.stopPropagation();
          showUpsell();
        }
      }}
    >
      <Box display="flex" flexDirection="column" justifyContent="center">
        <Checkbox
          id="checklist-new-item-completed-checkbox"
          checked={false}
          disabled
        />
      </Box>

      <TextField
        id={`new-checklist-item-input-${order}`}
        placeholder={i18n.t({
          id: 'checklist-item.task-item',
          message: 'Task Item'
        })}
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
        disabled={shouldDisableInput}
        sx={[!isEntitled && { pointerEvents: 'none' }]}
      />

      {/* If the text input has any characters added, show the save button */}
      {title.trim().length > 0 && (
        <Box display="flex" flexDirection="column" justifyContent="center">
          <Button
            id="checklist-new-item-save-button"
            variant="contained"
            size="small"
            onClick={handleCreate}
            disabled={!isEntitled}
          >
            <Trans id="checklist-new-item.save">Save</Trans>
          </Button>
        </Box>
      )}
    </Stack>
  );
}
