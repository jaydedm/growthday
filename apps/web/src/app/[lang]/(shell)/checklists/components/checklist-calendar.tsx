'use client'

import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import Box from '@mui/material/Box';
import { checklistStore } from '@/stores/checklist-store';
import { ChecklistCalendarDate } from './checklist-calendar-date';
import { ChecklistCalendarPrevButton } from './checklist-calendar-prev-button';
import { ChecklistCalendarNextButton } from './checklist-calendar-next-button';
import { ChecklistDate } from './checklist-date';
dayjs.extend(utc);
dayjs.extend(timezone);

export function ChecklistCalendar() {
  const startDate = dayjs.tz(checklistStore.use.startDate());
  const isCurrentWeek = startDate.isSame(dayjs.tz(), 'week');

  const calendarDates = Array.from({ length: 7 }, (_, i) => {
    const date = dayjs.tz(startDate).startOf('week').add(i, 'days');
    return <ChecklistCalendarDate key={`calendar-date-${i}`} date={date.format('YYYY-MM-DD')} />;
  });

  return (
    <Box display="flex" flexDirection="column">
      <ChecklistDate />
      <Box
        id="checklist-calendar"
        display="flex"
        flexGrow={1}
        justifyContent="space-between"
        alignItems="center"
        sx={{
          mt: '4px',
          minHeight: {
            xs: '71px',
            md: '95px',
          }
        }}
      >

        <ChecklistCalendarPrevButton />

        <Box flexGrow={1} sx={{ px: 2 }}>
          <Box
            id="checklist-calendar-date-wrapper"
            display="flex"
            flexGrow={1}
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 1 }}
          >
            {calendarDates}
          </Box>
        </Box>

        {!isCurrentWeek && (
          <ChecklistCalendarNextButton />
        )}
      </Box>
    </Box>
  );
}
