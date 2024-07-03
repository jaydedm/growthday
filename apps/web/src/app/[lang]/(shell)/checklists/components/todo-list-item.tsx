'use client';

import { ChangeEvent, MouseEvent, useState } from 'react';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { useDebounceCallback } from 'usehooks-ts';
import { TodoItem } from '@/api/todos/types';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import LoopIcon from '@mui/icons-material/Loop';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { listTodosQueryKey } from '@/api/todos/query-options';
import { useCalendarStore } from '@/stores/calendar-store';
import { useUpdateTodo } from '@/api/todos/update';
import { useDeleteTodo } from '@/api/todos/delete';
import { TodoFrequency } from '@/__generated__/API';
import { useQueryClient } from '@tanstack/react-query';
import { authStore } from '@/stores/auth-store';

/**
 * Props for the TodoListItem component.
 * 
 * @property {TodoItem} todo - The todo item to be displayed.
 */
export type TodoListItemProps = {
  todo: TodoItem;
};

/**
 * Component for displaying and interacting with a single todo item in the todo list.
 * 
 * @param {TodoListItemProps} props - The props for the TodoListItem component.
 * @returns {JSX.Element} The TodoListItem component.
 */
export function TodoListItem({ todo }: TodoListItemProps): JSX.Element {
  const { selectedDate } = useCalendarStore();
  const [title, setTitle] = useState<string>(todo.title);
  const [recurrenceAnchorEl, setRecurrenceAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteAnchorEl, setDeleteAnchorEl] = useState<null | HTMLElement>(null);
  const queryKey = listTodosQueryKey({
    filter: {
      and: [
        {
          date: {
            eq: selectedDate.toISOString(),
          }
        },
        {
          owner: {
            eq: authStore.get.userId(),
          }
        }
      ]
    },
  });
  const { mutateAsync: updateTodo } = useUpdateTodo(queryKey);
  const { mutateAsync: deleteTodo } = useDeleteTodo(queryKey);
  const { i18n } = useLingui();
  const queryClient = useQueryClient();

  /**
   * Handle the completion status change of the todo.
   * 
   * @param {ChangeEvent<HTMLInputElement>} event - The change event.
   */
  const handleCheck = async (event: ChangeEvent<HTMLInputElement>) => {
    analytics.track('Click', {
      element_id: 'todo-completed-checkbox',
      type: 'CHECKBOX',
      checked: event.target.checked,
    });
    await updateTodo({
      id: todo!.id,
      completed: event.target.checked,
    });
  };

  /**
   * Handle the title change of the todo with debouncing.
   * 
   * @param {ChangeEvent<HTMLInputElement>} event - The change event.
   */
  const handleChange = useDebounceCallback(async (event: ChangeEvent<HTMLInputElement>) => {
    if (todo) {
      try {
        await updateTodo({
          ...todo,
          title: event.target.value,
          frequency: todo.frequency as TodoFrequency,
          completed: todo.completed as boolean | undefined,
          weekday: todo.weekday as number | undefined,
          owner: todo.owner as any
        });
      } catch (e) {
        console.log('update error: ', e);
      }
    }
  }, 1000);

  /**
   * Handle the deletion of the todo.
   */
  const handleDelete = async () => {
    if (todo) {
      try {
        await deleteTodo({ id: todo.id });
      } catch (e) {
        console.log('delete error: ', e);
      }
    }
  };

  /**
   * Handle the recurrence change of the todo.
   * 
   * @param {TodoFrequency} frequency - The new frequency of the todo.
   */
  const handleChangeRecurrence = async (frequency: TodoFrequency) => {
    setRecurrenceAnchorEl(null);
    await updateTodo({
      id: todo!.id,
      frequency,
      weekday: frequency === TodoFrequency.WEEKLY ? selectedDate.day() : -1,
    });
  };

  const hasRecurrence = [TodoFrequency.WEEKLY, TodoFrequency.DAILY].includes(todo.frequency as TodoFrequency);

  return (
    <>
      <Stack>
        <Checkbox
          id="todo-completed-checkbox"
          data-testid="todo-completed-checkbox"
          checked={todo?.completed ?? false}
          onChange={handleCheck}
          inputProps={{ 'aria-label': i18n.t({ id: 'todo-item.completed', message: 'Todo item completed' }) }}
        />
        <TextField
          placeholder={i18n.t({ id: 'todo-item.placeholder', message: 'Todo item'})}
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
          data-testid="todo-recurrence-menu-button"
          id="todo-recurrence-menu-button"
          sx={{ height: 20, width: 20 }}
          onClick={(event: MouseEvent<HTMLElement>) => {
            analytics.track('Click', {
              element_id: 'todo-recurrence-menu-button',
              type: 'BUTTON',
            });
            setRecurrenceAnchorEl(event.currentTarget);
          }}
        >
          <LoopIcon
            sx={{
              color: (theme) => (hasRecurrence ? theme.palette.secondary.main : 'inherit'),
            }}
          />
        </IconButton>
        <IconButton
          data-testid="todo-delete-menu-button"
          id="todo-delete-menu-button"
          sx={{ height: 20, width: 20 }}
          onClick={(event: MouseEvent<HTMLElement>) => {
            analytics.track('Click', {
              element_id: 'todo-delete-menu-button',
              type: 'BUTTON',
            });
            setDeleteAnchorEl(event.currentTarget);
          }}
        >
          <DeleteIcon />
        </IconButton>
      </Stack>
      <Menu
        id="todo-recurrence-menu"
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
          id="todo-recurrence-single-button"
          data-testid="todo-recurrence-single-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'todo-recurrence-single-button',
              type: 'BUTTON',
            });
            await handleChangeRecurrence(TodoFrequency.SINGLE);
          }}
          selected={todo?.frequency === TodoFrequency.SINGLE}
        >
          <Trans id="todo.single">Does not repeat</Trans>
        </MenuItem>
        <MenuItem
          id="todo-recurrence-daily-button"
          data-testid="todo-recurrence-daily-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'todo-recurrence-daily-button',
              type: 'BUTTON',
            });
            await handleChangeRecurrence(TodoFrequency.DAILY);
          }}
          selected={todo?.frequency === TodoFrequency.DAILY}
        >
          <Trans id="todo.daily">Repeat Daily</Trans>
        </MenuItem>
        <MenuItem
          id="todo-recurrence-weekly-button"
          data-testid="todo-recurrence-weekly-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'todo-recurrence-weekly-button',
              type: 'BUTTON',
            });
            await handleChangeRecurrence(TodoFrequency.WEEKLY);
          }}
          selected={todo?.frequency === TodoFrequency.WEEKLY}
        >
          <Trans id="todo.weekly">Repeat Weekly</Trans>
        </MenuItem>
      </Menu>
      <Menu
        id="todo-delete-menu"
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
          id="todo-delete-button"
          onClick={async () => {
            analytics.track('Click', {
              element_id: 'todo-delete-button',
              type: 'BUTTON',
            });
            setDeleteAnchorEl(null);
            await handleDelete();
          }}
        >
          <Trans id="todo.delete">Delete</Trans>
        </MenuItem>
      </Menu>
    </>
  );
}
