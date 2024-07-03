'use client';

import { useRef, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
import { useLingui } from '@lingui/react';
import { useResizeObserver } from 'usehooks-ts';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import PreviousIcon from '@mui/icons-material/NavigateBefore';
import NextIcon from '@mui/icons-material/NavigateNext';
import { TodoCalendarDate } from './todo-calendar-date';
import { useCalendarStore } from '@/stores/calendar-store';
import { useListTodos } from '@/api/todos/list';
import { TodoItem } from '@/api/todos/types';
import { authStore } from '@/stores/auth-store';

/**
 * Component for displaying the todo calendar with navigation buttons.
 * 
 * @returns {JSX.Element} The TodoCalendar component.
 */
export function TodoCalendar(): JSX.Element {
  const calendarDatesRef = useRef<HTMLDivElement>(null);
  const { width: datesWidth } = useResizeObserver({ ref: calendarDatesRef });
  const { selectedDate, startDate, slots, setSlots, previousPage, nextPage } = useCalendarStore();
  const { i18n } = useLingui();

  // Fetch todos for the current calendar view
  const { data: todosData } = useListTodos({
    limit: 1000,
    filter: {
      and: [
        {
          date: {
            gt: startDate.subtract(1, 'day').endOf('day').toISOString()
          }
        },
        {
          date: {
            lt: startDate.add(slots + 1, 'day').toISOString()
          }
        },
        {
          owner: {
            eq: authStore.get.userId(),
          }
        }
      ]
    }
  });

  // Generate the dates and associated todos for the current calendar view
  const dates = useMemo(() => {
    return Array.from({ length: slots }, (_, i) => {
      const date = startDate.add(i, 'day');
      const todos = todosData?.filter(todo => dayjs(todo.date).isSame(date, 'day'));
      return (
        <TodoCalendarDate
          key={`calendar-date-${i}`}
          date={date}
          selectedDate={selectedDate}
          todos={todos as TodoItem[]}
        />
      );
    });
  }, [todosData, slots, startDate, selectedDate]);

  // Adjust the number of slots based on the available width
  useEffect(() => {
    const dateSlotsAvailable = Math.floor((datesWidth || 0) / 46);
    setSlots(dateSlotsAvailable);
  }, [datesWidth]);

  return (
    <Box>
      <Box sx={{ p: 2, overflow: 'hidden' }}>
        <Box display="flex" flexGrow={1} justifyContent="space-evenly" alignItems="center">
          <Tooltip title={i18n.t('weekly-calendar.aria.previous-week')}>
            <IconButton
              id="todo-calendar-previous-button"
              data-testid="todo-calendar-previous-button"
              color="inherit"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'todo-calendar-previous-button',
                  type: 'BUTTON',
                });
                previousPage();
              }}
            >
              <PreviousIcon />
            </IconButton>
          </Tooltip>
          <Box
            ref={calendarDatesRef}
            display="flex"
            flexGrow={1}
            justifyContent="space-evenly"
            alignItems="center"
            overflow="hidden"
          >
            {dates}
          </Box>
          <Tooltip title={i18n.t('weekly-calendar.aria.next-week')}>
            <IconButton
              id="todo-calendar-next-button"
              data-testid="todo-calendar-next-button"
              color="inherit"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'todo-calendar-next-button',
                  type: 'BUTTON',
                });
                nextPage();
              }}
            >
              <NextIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}
