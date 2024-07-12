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
import { ChecklistCalendarDate } from './checklist-calendar-date';
import { useCalendarStore } from '@/stores/calendar-store';
import { useListChecklistItems } from '@/api/checklist/list';
import { ChecklistItem } from '@/api/checklist/types';
import { authStore } from '@/stores/auth-store';

/**
 * Component for displaying the ChecklistItem calendar with navigation buttons.
 *
 * @returns {JSX.Element} The TodoCalendar component.
 */
export function ChecklistCalendar(): JSX.Element {
  const calendarDatesRef = useRef<HTMLDivElement>(null);
  const { width: datesWidth } = useResizeObserver({ ref: calendarDatesRef });
  const { selectedDate, startDate, slots, setSlots, previousPage, nextPage } =
    useCalendarStore();
  const { i18n } = useLingui();

  // Fetch ChecklistItems for the current calendar view
  const { data: ChecklistItemsData } = useListChecklistItems({
    limit: 1000,
    filter: {
      and: [
        {
          date: {
            gt: startDate.subtract(1, 'day').endOf('day').toISOString(),
          },
        },
        {
          date: {
            lt: startDate.add(slots + 1, 'day').toISOString(),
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

  // Generate the dates and associated ChecklistItems for the current calendar view
  const dates = useMemo(() => {
    return Array.from({ length: slots }, (_, i) => {
      const date = startDate.add(i, 'day');
      const ChecklistItems = ChecklistItemsData?.filter((ChecklistItem) =>
        dayjs(ChecklistItem.date).isSame(date, 'day')
      );
      return (
        <ChecklistCalendarDate
          key={`calendar-date-${i}`}
          date={date}
          selectedDate={selectedDate}
          todos={ChecklistItems as ChecklistItem[]}
        />
      );
    });
  }, [ChecklistItemsData, slots, startDate, selectedDate]);

  // Adjust the number of slots based on the available width
  useEffect(() => {
    const dateSlotsAvailable = Math.floor((datesWidth || 0) / 46);
    setSlots(dateSlotsAvailable);
  }, [datesWidth]);

  return (
    <Box>
      <Box sx={{ p: 2, overflow: 'hidden' }}>
        <Box
          display="flex"
          flexGrow={1}
          justifyContent="space-evenly"
          alignItems="center"
        >
          <Tooltip title={i18n.t('weekly-calendar.aria.previous-week')}>
            <IconButton
              id="checklistItem-calendar-previous-button"
              data-testid="checklistItem-calendar-previous-button"
              color="inherit"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'checklistItem-calendar-previous-button',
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
              id="checklistItem-calendar-next-button"
              data-testid="checklistItem-calendar-next-button"
              color="inherit"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'checklistItem-calendar-next-button',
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
