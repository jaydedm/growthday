'use client';

import { useState, ChangeEvent } from 'react';
import { useLingui } from '@lingui/react';
import { listTodosQueryKey } from '@/api/todos/query-options';
import { useCalendarStore } from '@/stores/calendar-store';
import { useCreateTodo } from '@/api/todos/create';
import { TodoFrequency } from '@/__generated__/API';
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
 * Props for the NewTodo component.
 * 
 * @property {number} order - The order number of the new todo.
 */
export type NewTodoProps = {
  order: number;
};

/**
 * Component for creating a new todo.
 * 
 * @param {NewTodoProps} props - The props for the NewTodo component.
 * @returns {JSX.Element} The NewTodo component.
 */
export function NewTodo({ order }: NewTodoProps): JSX.Element {
  // Get the selected date from the calendar store
  const { selectedDate } = useCalendarStore();
  
  // Local state for the todo title and completion status
  const [title, setTitle] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);
  
  // Generate the query key for listing todos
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
  
  // Get the createTodo mutation function
  const { mutateAsync: createTodo } = useCreateTodo(queryKey);
  
  // Get the i18n object for localized messages
  const { i18n } = useLingui();

  // Handler for creating a new todo
  const handleCreate = async () => {
    try {
      analytics.track('Click', {
        element_id: 'new-todo-save-button',
        type: 'BUTTON',
      });
      setTitle('');
      setChecked(false);
      await createTodo({
        title,
        date: selectedDate.toISOString(),
        frequency: TodoFrequency.SINGLE,
        completed: checked,
        owner: authStore.get.userId(),
      });
    } catch (e) {
      console.log('update error: ', e);
    }
  };

  // Define input properties for the TextField component
  const inputProps: InputPropsType = {
    disableUnderline: true,
    sx: { paddingTop: '5px' }
  } as const;

  // Add a save button as the end adornment if the title length is greater than 1
  if (title.length > 1) {
    inputProps.endAdornment = (
      <Button
        id="new-todo-save-button"
        data-testid="new-todo-save-button"
        variant="text"
        size="small"
        onClick={handleCreate}
      >
        <Trans id="todo.save">Save</Trans>
      </Button>
    );
  }

  return (
    <Stack>
      <Checkbox
        id="new-todo-completed-checkbox"
        data-testid="new-todo-completed-checkbox"
        checked={checked}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          analytics.track('Click', {
            element_id: 'new-todo-completed-checkbox',
            type: 'CHECKBOX',
            checked: event.target.checked
          });
          setChecked(event.target.checked);
        }}
        inputProps={{ 'aria-label': i18n.t('todo.completed') }}
      />
      <TextField
        placeholder={`Todo item #${order}`}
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
