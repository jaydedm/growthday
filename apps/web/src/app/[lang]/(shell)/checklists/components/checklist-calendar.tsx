'use client';

import { useLingui } from '@lingui/react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import PreviousIcon from '@mui/icons-material/NavigateBefore';
import NextIcon from '@mui/icons-material/NavigateNext';
import { ChecklistCalendarDate } from './checklist-calendar-date';
import { calendarStore } from '@/stores/calendar-store';
import { PaperIconButton } from './paper-icon-button';

/**
 * A weekly checklist calendar component.
 */
export function ChecklistCalendar() {
  const { i18n } = useLingui();

  const calendarDates = Array.from({ length: 7 }, (_, i) => {
    const date = calendarStore.use.startDate().add(i, 'days');
    return <ChecklistCalendarDate key={`calendar-date-${i}`} date={date} />;
  });

  return (
    <Box
      display="flex"
      flexGrow={1}
      justifyContent="space-evenly"
      alignItems="center"
      sx={{ mt: 1 }}
    >
      <Tooltip title={i18n.t('checklist-calendar.aria.previous-week')}>
        <PaperIconButton
          id="checklist-calendar-previous-button"
          data-testid="checklist-calendar-previous-button"
          color="inherit"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'checklist-calendar-previous-button',
              type: 'BUTTON'
            });
            calendarStore.set.previousPage();
          }}
        >
          <PreviousIcon />
        </PaperIconButton>
      </Tooltip>
      <Box flexGrow={1} sx={{ px: 2 }}>
        <Box
          display="flex"
          flexGrow={1}
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 1 }}
        >
          {calendarDates}
        </Box>
        <Divider />
      </Box>
      <Tooltip title={i18n.t('checklist-calendar.aria.next-week')}>
        <PaperIconButton
          id="checklist-calendar-next-button"
          data-testid="checklist-calendar-next-button"
          color="inherit"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'checklist-calendar-next-button',
              type: 'BUTTON'
            });
            calendarStore.set.nextPage();
          }}
        >
          <NextIcon />
        </PaperIconButton>
      </Tooltip>
    </Box>
  );
}
