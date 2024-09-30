'use client';

import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { CircleContainer } from './circle-container';
import { DayOfWeek } from './day-of-week';
import { DayOfMonth } from './day-of-month';
import { checklistStore } from '@/stores/checklist-store';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Props for the ChecklistCalendarDate component.
 */
export type ChecklistCalendarDateProps = {
  date: Dayjs;
};

/**
 * Component for displaying a date in the checklist calendar.
 */
export function ChecklistCalendarDate({
  date
}: ChecklistCalendarDateProps): JSX.Element {
  const today = checklistStore.use.today();
  const selectedDate = checklistStore.use.selectedDate();
  const isCurrentDay = date.isSame(today, 'day');
  // Future days are disabled from selection
  const isDisabled = date.isAfter(today, 'day');

  // Add a11y keyboard equivalent to the calendar date onClick event.
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    action: () => void
  ) => {
    // Allow either enter or space key to simulate the mouse click
    if (!isDisabled && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      action();
    }
  };

  const isSelectedDate = date.isSame(selectedDate, 'day');
  const isStartOfMonth = date.isSame(date.startOf('month'), 'day');
  const isEndOfMonth = date.isSame(date.endOf('month'), 'day');
  const daysInWeek = Array.from({ length: 7 }, (_, i) =>
    date.startOf('week').add(i, 'days')
  );
  const isWednesday = date.day() === 3;
  const monthStartExistsOnCalendar = daysInWeek.some((day) =>
    day.isSame(date.startOf('month'), 'day')
  );
  const monthEndExistsOnCalendar = daysInWeek.some((day) =>
    day.isSame(date.endOf('month'), 'day')
  );

  let displayMonth;
  if (isWednesday && !monthStartExistsOnCalendar && !monthEndExistsOnCalendar) {
    displayMonth = true;
  } else {
    displayMonth = isStartOfMonth || isEndOfMonth;
  }

  const handleClick = () => {
    if (isDisabled) return;

    analytics.track('Click', {
      element_id: 'checklist-calendar-date',
      parent_id: 'Checklists',
      type: 'BUTTON',
      context: {
        selectedYear: selectedDate.format('YYYY'),
        selectedMonth: selectedDate.format('MM'),
        selectedDate: selectedDate.format('DD')
      }
    });
    checklistStore.set.selectedDate(date);
  };

  return (
    <Tooltip title={dayjs.tz(date.toString()).format('dddd | LL')}>
      <Stack
        id="checklist-calendar-date"
        data-date={date.toISOString()}
        direction="column"
        spacing={0.5}
        tabIndex={isDisabled ? undefined : 0}
        role="button"
        onKeyDown={(event) => handleKeyDown(event, handleClick)}
        onClick={handleClick}
        sx={{
          p: {
            xs: isCurrentDay ? 0.5 : 0,
            md: isCurrentDay ? 2 : 0,
          },
          background: theme => isCurrentDay ? theme.palette.background.paper : undefined,
          boxShadow: theme => isCurrentDay ? theme.shadows[3] : undefined,
          borderRadius: isCurrentDay ? '12px' : undefined,
          '&:hover': {
            cursor: isDisabled ? 'default' : 'pointer'
          }
        }}
      >
        <DayOfWeek align="center" selected={isSelectedDate} disabled={isDisabled}>
          {dayjs.tz(date.toString()).format('dd')}
        </DayOfWeek>
        <CircleContainer selected={isSelectedDate}>
          <DayOfMonth align="center" component="span" selected={isSelectedDate} disabled={isDisabled}>
            {date.date()}
          </DayOfMonth>
        </CircleContainer>
      </Stack>
    </Tooltip>
  );
}
