'use client';

import { useEffect, useState } from 'react';
import { Trans } from '@lingui/macro';
import { useCalendarStore } from '@/stores/calendar-store';
import { useListChecklistItems } from '@/api/checklist/list';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import { ChecklistItemRow } from './checklist-item-row';
import { NewChecklistItem } from './new-checklist-item';
import { authStore } from '@/stores/auth-store';

/**
 * Component for displaying a list of todos for the selected date.
 *
 * @returns {JSX.Element} The TodoList component.
 */
export function ChecklistList(): JSX.Element {
  const { selectedDate } = useCalendarStore();
  const [newTodoCount, setNewTodoCount] = useState<number>(0);

  // Fetch todos for the selected date
  const { data: todosData, isLoading } = useListChecklistItems({
    limit: 1000,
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

  // Map over the fetched todos to create TodoListItem components
  const todoListItems = (todosData || []).map((todo, i) => {
    return <ChecklistItemRow key={`todo-${i}`} item={todo as any} />;
  });

  // Create placeholders for new todos if there are less than the minimum number of todos
  const minimumPlaceholders = 3;
  const placeholderCount = minimumPlaceholders - todoListItems.length;
  const placeholders = Array.from(
    { length: placeholderCount > 0 ? placeholderCount : 0 },
    (_, i) => <NewChecklistItem key={`new-todo-${i + 1}`} order={i + 1} />
  );

  // Create additional new todo inputs based on the newTodoCount
  const newTodos = Array.from({ length: newTodoCount }, (_, i) => (
    <NewChecklistItem
      key={`new-todo-${placeholders.length + i + 1}`}
      order={placeholders.length + i + 1}
    />
  ));

  // Reset the newTodoCount whenever the selected date changes
  useEffect(() => {
    setNewTodoCount(0);
  }, [selectedDate]);

  return (
    <Paper sx={{ p: 2, minHeight: '160px' }}>
      {isLoading ? (
        <Typography>
          <Trans id="todo-list.loading">Loading todos...</Trans>
        </Typography>
      ) : (
        <>
          {todoListItems}
          {placeholders}
          {newTodos}
          <Button
            id="todo-add-new-button"
            data-testid="todo-add-new-button"
            variant="text"
            startIcon={<AddIcon />}
            onClick={() => {
              analytics.track('Click', {
                element_id: 'todo-add-new-button',
                type: 'BUTTON',
              });
              setNewTodoCount((prev) => prev + 1);
            }}
          >
            <Trans id="todo-list.add">Add New</Trans>
          </Button>
        </>
      )}
    </Paper>
  );
}
