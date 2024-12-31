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
import { isUserDev } from '@/utils/acl';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';

dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistListItemProps = {
  item: CombinedChecklistItem;
  onChange: (
    creates: CombinedChecklistItem[],
    updates: CombinedChecklistItem[]
  ) => void;
};

export function ChecklistListItem({ item, onChange }: ChecklistListItemProps) {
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
  const user = authStore.useTracked.user();
  const userIsDev = isUserDev(user);

  /**
   * Handle the checkbox checked/unchecked event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    const updatedChecklistItem = { ...item, completed: event.target.checked };
    onChange([], [updatedChecklistItem]);
    if (event.target.checked) {
      snackbarStore.set.create(
        'success',
        i18n.t({
          id: 'checklist-item.task-completed',
          message: 'Awesome effort! Task completed!'
        })
      );
    }
  };

  /**
   * Save changes to title.
   */
  const saveTitle = async () => {
    if (title.trim().length > 0) {
      const updatedChecklistItem = { ...item, title };
      onChange([], [updatedChecklistItem]);
    } else {
      setTitle(item.title);
    }
  };

  /**
   * Handle change of checklist item recurrence between daily recurrence and no recurrence.
   */
  const handleChangeRecurrence = async (frequency: ItemFrequency) => {
    setMenuAnchorEl(null);
    const updatedChecklistItem = { ...item, frequency };
    onChange([], [updatedChecklistItem]);
    if (frequency === ItemFrequency.DAILY) {
      snackbarStore.set.create(
        'success',
        i18n.t({
          id: 'checklist-item.recurring-saved',
          message: 'Recurring task saved'
        })
      );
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
        selected_year: dayjs.tz(selectedDate).format('YYYY'),
        selected_month: dayjs.tz(selectedDate).format('MM'),
        selected_date: dayjs.tz(selectedDate).format('DD')
      }
    });
    setMenuAnchorEl(null);
    if (item.frequency === ItemFrequency.DAILY) {
      if (!isCurrentDay) {
        const updatedChecklistItem = {
          ...item,
          deleted: true
        };
        onChange([], [updatedChecklistItem]);
      } else {
        setDeleteDialogOpen(true);
        analytics.track('Element Visible', {
          element_id: `checklist-delete-dialog`,
          parent_id: 'Checklists',
          type: 'MODAL'
        });
      }
    }
    if (item.frequency === ItemFrequency.NONE) {
      const updatedChecklistItem = {
        ...item,
        deleted: true,
        endDate: dayjs.tz(selectedDate).subtract(1, 'day').format('YYYY-MM-DD')
      };
      onChange([], [updatedChecklistItem]);
      const currentPlaceholderCount = checklistStore.get.minPlaceholderCount();
      checklistStore.set.minPlaceholderCount(currentPlaceholderCount - 1);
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
        await saveTitle();
        (event.target as HTMLElement).blur();
      }
      if (item.frequency === ItemFrequency.DAILY) {
        if (!isCurrentDay) {
          const updatedChecklistItem: CombinedChecklistItem = {
            id: item.id,
            title: item.title,
            date: item.date,
            owner: item.owner,
            frequency: item.frequency,
            weekday: item.weekday,
            completed: item.completed,
            deleted: true,
            order: item.order
          };
          const newChecklistItem = {
            id: v4(),
            title,
            owner: user?.id || '',
            date: selectedDate,
            frequency: ItemFrequency.NONE,
            weekday: item.weekday,
            completed: item.completed,
            deleted: item.deleted,
            order: item.order
          };
          await onChange([newChecklistItem], [updatedChecklistItem]);
        } else {
          setEditDialogOpen(true);
          analytics.track('Element Visible', {
            element_id: `checklist-edit-dialog`,
            parent_id: 'Checklists',
            type: 'MODAL'
          });
        }
      }
    }
  };

  /**
   * Handle click of the save button from within the delete dialog.
   */
  const handleDeleteDialogSave = async (option: ChecklistDialogOption) => {
    if (option === ChecklistDialogOption.SINGLE_INSTANCE) {
      const updatedChecklistItem = {
        ...item,
        deleted: true
      };
      await onChange([], [updatedChecklistItem]);
    }
    if (option === ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES) {
      const updatedChecklistItem = {
        ...item,
        deleted: true,
        endDate: dayjs.tz(selectedDate).subtract(1, 'day').format('YYYY-MM-DD')
      };
      await onChange([], [updatedChecklistItem]);
    }
    setDeleteDialogOpen(false);
  };

  /**
   * Handle the edit dialog save event. Work In Progress
   */
  const handleEditDialogSave = async (option: ChecklistDialogOption) => {
    let updatedChecklistItem: CombinedChecklistItem = {
      id: item.id,
      title: item.title,
      date: item.date,
      owner: item.owner,
      frequency: item.frequency,
      weekday: item.weekday,
      completed: item.completed,
      deleted: true,
      order: item.order
    };
    if (option === ChecklistDialogOption.CURRENT_AND_FUTURE_INSTANCES) {
      updatedChecklistItem.endDate = dayjs
        .tz(selectedDate)
        .subtract(1, 'day')
        .format('YYYY-MM-DD');
    }

    const newChecklistItem = {
      id: v4(),
      title,
      owner: user?.id || '',
      date: selectedDate,
      frequency:
        option === ChecklistDialogOption.SINGLE_INSTANCE
          ? ItemFrequency.NONE
          : ItemFrequency.DAILY,
      weekday: item.weekday,
      completed: item.completed,
      deleted: item.deleted,
      order: item.order
    };
    await onChange([newChecklistItem], [updatedChecklistItem]);
    if (inputRef.current) {
      inputRef.current.blur();
    }
    setEditDialogOpen(false);
    snackbarStore.set.create(
      'success',
      i18n.t({
        id: 'checklist-item.recurring-saved',
        message: 'Recurring task saved'
      })
    );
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
    await saveTitle();
  };

  if (item.deleted) return null;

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
        {(isCurrentDay || userIsDev) && (
          <MenuItem
            id="checklist-item-recurrence-button"
            onClick={async () => {
              analytics.track('Click', {
                element_id: 'checklist-item-recurrence-button',
                parent_id: 'Checklists',
                type: 'BUTTON',
                context: {
                  frequency:
                    item.frequency === ItemFrequency.DAILY
                      ? ItemFrequency.NONE
                      : ItemFrequency.DAILY,
                  title,
                  selected_year: dayjs.tz(selectedDate).format('YYYY'),
                  selected_month: dayjs.tz(selectedDate).format('MM'),
                  selected_date: dayjs.tz(selectedDate).format('DD')
                }
              });
              await handleChangeRecurrence(
                item.frequency === ItemFrequency.DAILY
                  ? ItemFrequency.NONE
                  : ItemFrequency.DAILY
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
