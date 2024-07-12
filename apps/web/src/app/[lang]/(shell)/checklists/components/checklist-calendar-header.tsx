'use client';

import { useState } from 'react';
import { Dayjs } from 'dayjs';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { styled } from '@mui/system';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickersDay } from '@mui/x-date-pickers/PickersDay';
import { useCalendarStore } from '@/stores/calendar-store';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Modal from '@mui/material/Modal';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

/**
 * Styled custom day picker component for the calendar.
 */
const CustomPickersDay = styled(PickersDay)(({ theme }) => ({
  '&.Mui-selected': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.secondary.dark
        : theme.palette.secondary.main,
    color: theme.palette.common.white,
  },
  '&:hover': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.primary.dark
        : theme.palette.primary.main,
    color: theme.palette.common.white,
  },
  '&.Mui-selected:hover, &.Mui-selected:focus': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.secondary.main
        : theme.palette.secondary.dark,
  },
}));

/**
 * Component for displaying a checklist calendar with a modal for selecting dates.
 *
 * @returns {JSX.Element} The checklist calendar component.
 */
export function ChecklistCalendarHeader(): JSX.Element {
  // Get state and actions from the calendar store
  const { selectedDate, setSelectedDate, setStartDate } = useCalendarStore();

  // Local state for managing the modal open state and the selected date
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Dayjs>(selectedDate);

  // Get the i18n object for localized messages
  const { i18n } = useLingui();

  // Handlers for opening and closing the modal
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Handler for confirming the date selection
  const handleConfirm = () => {
    setSelectedDate(date);
    setStartDate(date.startOf('week'));
    handleClose();
  };

  return (
    <>
      <Tooltip title={i18n.t('checklist-calendar.modal.heading')}>
        <IconButton
          id="checklist-calendar-menu-button"
          data-testid="checklist-calendar-menu-button"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'checklist-calendar-menu-button',
              type: 'BUTTON',
            });
            handleOpen();
          }}
          sx={{ width: 24, height: 24 }}
        >
          <CalendarTodayIcon sx={{ fontSize: 24 }} />
        </IconButton>
      </Tooltip>
      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: 'absolute' as 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            p: 3,
          }}
        >
          <Typography variant="h6" component="h2">
            <Trans id="checklist-calendar.modal.heading">Select a date</Trans>
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateCalendar
              value={date}
              onChange={(newValue: Dayjs) => {
                setDate(newValue);
              }}
              slots={{
                day: CustomPickersDay,
              }}
            />
          </LocalizationProvider>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
            <Button variant="text" onClick={handleClose}>
              <Trans id="checklist-calendar.modal.cancel">Cancel</Trans>
            </Button>
            <Button variant="contained" onClick={handleConfirm}>
              <Trans id="checklist-calendar.modal.confirm">Done</Trans>
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
}
