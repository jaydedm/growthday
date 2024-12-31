'use client';
import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { CircleContainer } from './circle-container';
import { DayOfWeek } from './day-of-week';
import { DayOfMonth } from './day-of-month';
import { checklistStore } from '@/stores/checklist-store';
dayjs.extend(utc);
dayjs.extend(timezone);

type ChecklistCalendarDateProps = {
  date: string;
};

export function ChecklistCalendarDate({ date }: ChecklistCalendarDateProps) {
  const thisDay = dayjs.tz(date);
  const isCurrentDay = thisDay.isSame(dayjs.tz(), 'day');
  const isDisabled = thisDay.isAfter(dayjs.tz(), 'day');

  const isSelectedDate = thisDay.isSame(
    dayjs.tz(checklistStore.use.selectedDate()),
    'day'
  );
  const isStartOfMonth = thisDay.isSame(thisDay.startOf('month'), 'day');
  const isEndOfMonth = thisDay.isSame(thisDay.endOf('month'), 'day');
  const daysInWeek = Array.from({ length: 7 }, (_, i) =>
    thisDay.startOf('week').add(i, 'days')
  );
  const isWednesday = thisDay.day() === 3;
  const monthStartExistsOnCalendar = daysInWeek.some((day) =>
    day.isSame(thisDay.startOf('month'), 'day')
  );
  const monthEndExistsOnCalendar = daysInWeek.some((day) =>
    day.isSame(thisDay.endOf('month'), 'day')
  );

  let displayMonth;
  if (isWednesday && !monthStartExistsOnCalendar && !monthEndExistsOnCalendar) {
    displayMonth = true;
  } else {
    displayMonth = isStartOfMonth || isEndOfMonth;
  }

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

  const handleClick = () => {
    if (isDisabled) return;

    analytics.track('Click', {
      element_id: 'checklist-calendar-date',
      parent_id: 'Checklists',
      type: 'BUTTON',
      context: {
        selected_year: dayjs.tz(date).format('YYYY'),
        selected_month: dayjs.tz(date).format('MM'),
        selected_date: dayjs.tz(date).format('DD')
      }
    });
    checklistStore.set.selectedDate(dayjs.tz(date).format('YYYY-MM-DD'));
  };

  return (
    <Stack
      direction="column"
      spacing={'4px'}
      textAlign="center"
      role="button"
      tabIndex={isDisabled ? undefined : 0}
      onKeyDown={(event) => handleKeyDown(event, handleClick)}
      onClick={handleClick}
      sx={{
        p: {
          xs: isCurrentDay ? 0.5 : 0,
          md: isCurrentDay ? 2 : 0
        },
        background: (theme) =>
          isCurrentDay ? theme.palette.background.paper : undefined,
        boxShadow: (theme) => {
          return isCurrentDay ? theme.shadows[3] : undefined;
        },
        borderRadius: isCurrentDay ? '12px' : undefined,
        '&:hover': {
          cursor: isDisabled ? 'default' : 'pointer'
        }
      }}
    >
      <DayOfWeek align="center" selected={isSelectedDate} disabled={isDisabled}>
        {dayjs.tz(date).format('dd')}
      </DayOfWeek>
      <CircleContainer selected={isSelectedDate}>
        <DayOfMonth
          align="center"
          component="span"
          selected={isSelectedDate}
          disabled={isDisabled}
        >
          {dayjs.tz(date).date()}
        </DayOfMonth>
      </CircleContainer>
    </Stack>
  );
}
