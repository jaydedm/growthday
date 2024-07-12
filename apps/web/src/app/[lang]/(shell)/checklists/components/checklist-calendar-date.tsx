'use client';

import { Dayjs } from 'dayjs';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { CircleContainer } from './circle-container';
import { DayOfWeek } from './day-of-week';
import { DayOfMonth } from './day-of-month';
import { useCalendarStore } from '@/stores/calendar-store';
import { ChecklistItem } from '@/api/checklist/types';

/**
 * Props for the TodoCalendarDate component.
 *
 * @property {Dayjs} date - The date to be displayed.
 * @property {Dayjs} selectedDate - The currently selected date.
 * @property {ChecklistItem[]} todos - The list of todos for the date.
 */
export type ChecklistCalendarDateProps = {
  date: Dayjs;
  selectedDate: Dayjs;
  todos: ChecklistItem[];
};

/**
 * Component for displaying a date in the todo calendar.
 *
 * @param {ChecklistCalendarDateProps} props - The props for the TodoCalendarDate component.
 * @returns {JSX.Element} The TodoCalendarDate component.
 */
export function ChecklistCalendarDate({
  date,
  selectedDate,
  todos,
}: ChecklistCalendarDateProps): JSX.Element {
  // Get the setSelectedDate function from the calendar store
  const { setSelectedDate } = useCalendarStore();

  /**
   * Add a11y keyboard equivalent to the calendar date onClick event.
   *
   * @param {React.KeyboardEvent<HTMLDivElement>} event - The keyboard event.
   * @param {() => void} action - The action to perform on key press.
   */
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    action: () => void
  ) => {
    // allow either enter or space key to simulate the mouse click
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  // Determine if the date is the selected date
  const isSelectedDate = date.isSame(selectedDate, 'day');
  // Determine if the date is the start of the month
  const isStartOfMonth = date.isSame(date.startOf('month'), 'day');
  // Determine if the date is the end of the month
  const isEndOfMonth = date.isSame(date.endOf('month'), 'day');
  // Determine if the month should be displayed
  const showMonth = isStartOfMonth || isEndOfMonth;

  return (
    <Tooltip title={date.format('dddd, LL')}>
      <Stack
        id="todo-calendar-date"
        data-testid="todo-calendar-date"
        direction="column"
        spacing={0.5}
        tabIndex={0}
        role="button"
        onKeyDown={(event) => handleKeyDown(event, () => setSelectedDate(date))}
        onClick={() => {
          analytics.track('Click', {
            element_id: 'todo-calendar-date',
            type: 'BUTTON',
          });
          setSelectedDate(date);
        }}
        sx={{
          px: 1,
          '&:hover': {
            cursor: 'pointer',
          },
        }}
      >
        <Typography sx={{ fontSize: '10px' }} align="center">
          {showMonth ? <>{date.format('MMM')}</> : <>&nbsp;</>}
        </Typography>
        <DayOfWeek align="center" selected={isSelectedDate}>
          {date.format('dd')}
        </DayOfWeek>
        <CircleContainer selected={isSelectedDate}>
          <DayOfMonth align="center" component="span" selected={isSelectedDate}>
            {date.date()}
          </DayOfMonth>
        </CircleContainer>
        {(todos || []).length > 0 ? (
          <Box display="flex" justifyContent="center">
            <Box
              sx={{
                backgroundColor: (theme) => theme.palette.secondary.main,
                width: '5px',
                height: '5px',
                borderRadius: '50%',
              }}
            />
          </Box>
        ) : (
          <Box sx={{ height: '5px' }} />
        )}
      </Stack>
    </Tooltip>
  );
}
