'use client';

import {
  ChangeEvent,
  KeyboardEvent,
  MouseEvent,
  useState,
  useRef
} from 'react';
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
import { ItemFrequency } from '@/__generated__/API';
import { CombinedChecklistItem } from '@/api/checklists/types';
import { checklistStore } from '@/stores/checklist-store';
import { ChecklistEditDialog } from './dialogs/checklist-edit-dialog';
import { ChecklistDeleteDialog } from './dialogs/checklist-delete-dialog';
import { ChecklistDialogOption } from '../types';
import { useAuthStore } from '@/stores/auth-store-provider';
dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistListItemProps = {
  item: CombinedChecklistItem;
  onChange: (
    creates: CombinedChecklistItem[],
    updates: CombinedChecklistItem[]
  ) => void;
  onAdd: (item: CombinedChecklistItem) => void;
  onEditNew: (
    item: CombinedChecklistItem,
    title: string,
    option: ChecklistDialogOption
  ) => void;
  onDelete: (
    item: CombinedChecklistItem,
    option: ChecklistDialogOption
  ) => void;
};

export function ChecklistNewRecurringItem({
  item,
  onChange,
  onAdd,
  onEditNew,
  onDelete
}: ChecklistListItemProps) {
  const authStore = useAuthStore();
  const inputRef = useRef<HTMLInputElement>();
  const today = checklistStore.use.today();
  const selectedDate = checklistStore.use.selectedDate();
  const isCurrentDay = dayjs.tz(selectedDate).isSame(today, 'day');
  const [title, setTitle] = useState<string>(item.title);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [editDialogOpen, setEditDialogOpen] = useState<boolean>(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const { i18n } = useLingui();

  /**
   * Handle the checkbox checked/unchecked event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    const updatedChecklistItem = { ...item, completed: event.target.checked };
    onAdd(updatedChecklistItem);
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
        selected_year: dayjs.tz(selectedDate).format('YYYY'),
        selected_month: dayjs.tz(selectedDate).format('MM'),
        selected_date: dayjs.tz(selectedDate).format('DD')
      }
    });
    setMenuAnchorEl(null);
    if (!isCurrentDay) {
      await onDelete(
        { ...item, owner: authStore.get.userId() || '' },
        ChecklistDialogOption.SINGLE_INSTANCE
      );
    } else {
      setDeleteDialogOpen(true);
      analytics.track('Element Visible', {
        element_id: `checklist-delete-dialog`,
        parent_id: 'Checklists',
        type: 'MODAL'
      });
    }
  };

  const updateChecklistItem = async () => {
    if (!isCurrentDay) {
      await onEditNew(item, title, ChecklistDialogOption.SINGLE_INSTANCE);
    } else {
      setEditDialogOpen(true);
      analytics.track('Element Visible', {
        element_id: `checklist-edit-dialog`,
        parent_id: 'Checklists',
        type: 'MODAL'
      });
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
      if (inputRef.current) {
        inputRef.current.blur();
      }
      await updateChecklistItem();
    }
  };

  /**
   * Handle click of the save button from within the delete dialog.
   */
  const handleDeleteDialogSave = async (option: ChecklistDialogOption) => {
    await onDelete(item, option);
    setDeleteDialogOpen(false);
  };

  /**
   * Handle the edit dialog save event. Work In Progress
   */
  const handleEditDialogSave = async (option: ChecklistDialogOption) => {
    await onEditNew(item, title, option);
    setEditDialogOpen(false);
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
    if (item.frequency !== ItemFrequency.DAILY && title.length > 0) {
      if (inputRef.current) {
        inputRef.current.blur();
      }
      await updateChecklistItem();
    }
  };

  return (
    <>
      <Stack>
        <Stack
          flexGrow={1}
          sx={{
            '&:hover': {
              backgroundColor: (theme) => theme.palette.action.hover
            }
          }}
        >
          <Box display="flex" flexDirection="column" justifyContent="center">
            <Checkbox
              id="checklist-item-completed-checkbox"
              data-testid="checklist-item-completed-checkbox"
              checked={item.completed}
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
              }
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
          {isCurrentDay && (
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
            title={i18n.t({
              id: 'checklist-item.checklist-options',
              message: 'Checklist Options'
            })}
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
