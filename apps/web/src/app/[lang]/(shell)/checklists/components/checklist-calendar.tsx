'use client';

import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import PreviousIcon from '@mui/icons-material/NavigateBefore';
import NextIcon from '@mui/icons-material/NavigateNext';
import { ChecklistCalendarDate } from './checklist-calendar-date';
import { checklistStore } from '@/stores/checklist-store';
import { PaperIconButton } from './paper-icon-button';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * A weekly checklist calendar component.
 */
export function ChecklistCalendar() {
  const today = checklistStore.use.today();
  const startDate = checklistStore.use.startDate();
  const { i18n } = useLingui();

  const calendarDates = Array.from({ length: 7 }, (_, i) => {
    const date = checklistStore.use.startDate().add(i, 'days');
    return <ChecklistCalendarDate key={`calendar-date-${i}`} date={date} />;
  });

  const isCurrentWeek = startDate.isSame(today, 'week');

  return (
    <Box
      id="checklist-calendar"
      display="flex"
      flexGrow={1}
      justifyContent="space-evenly"
      alignItems="center"
      sx={{
        mt: 1,
        minHeight: {
          xs: '71px',
          md: '95px',
        }
      }}
    >
      <Tooltip title={i18n.t('checklist-calendar.aria.previous-week')}>
        <PaperIconButton
          id="checklist-calendar-previous-button"
          color="inherit"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'checklist-calendar-previous-button',
              parent_id: 'Checklists',
              type: 'BUTTON'
            });
            checklistStore.set.previousPage();
          }}
        >
          <PreviousIcon />
        </PaperIconButton>
      </Tooltip>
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
        <Tooltip title={i18n.t('checklist-calendar.aria.next-week')}>
          <PaperIconButton
            id="checklist-calendar-next-button"
            color="inherit"
            onClick={() => {
              analytics.track('Click', {
                element_id: 'checklist-calendar-next-button',
                parent_id: 'Checklists',
                type: 'BUTTON'
              });
              checklistStore.set.nextPage();
            }}
          >
            <NextIcon />
          </PaperIconButton>
        </Tooltip>
      )}
    </Box>
  );
}
