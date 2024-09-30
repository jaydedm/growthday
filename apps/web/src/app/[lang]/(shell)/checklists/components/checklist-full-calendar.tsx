'use client';

import { useState, useEffect } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/macro';
import { styled } from '@mui/system';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { PickersDay, PickersDayProps } from '@mui/x-date-pickers/PickersDay';
import { checklistStore } from '@/stores/checklist-store';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Modal from '@mui/material/Modal';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Styled custom day picker component for the calendar.
 */
const CustomPickersDay = styled((props: PickersDayProps<Dayjs>) => {
  const { day, outsideCurrentMonth, ...other } = props;
  const isFutureDate = day.isAfter(dayjs.tz(), 'day'); // Disable future dates

  return (
    <PickersDay
      {...other}
      day={day}
      outsideCurrentMonth={outsideCurrentMonth}
      disabled={isFutureDate} // Disable future dates
    />
  );
})(({ theme }) => ({
  '&.Mui-selected': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.secondary.dark
        : theme.palette.secondary.main,
    color: theme.palette.common.white
  },
  '&:hover': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.primary.dark
        : theme.palette.primary.main,
    color: theme.palette.common.white
  },
  '&.Mui-selected:hover, &.Mui-selected:focus': {
    backgroundColor:
      theme.palette.mode === 'dark'
        ? theme.palette.secondary.main
        : theme.palette.secondary.dark
  }
}));

/**
 * Component for displaying a checklist calendar with a modal for selecting dates.
 */
export function ChecklistFullCalendar(): JSX.Element {
  const selectedDate = checklistStore.use.selectedDate();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Dayjs>(selectedDate);
  const { i18n } = useLingui();

  // Handlers for opening and closing the modal
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // Handler for confirming the date selection
  const handleConfirm = () => {
    checklistStore.set.selectedDate(date);
    checklistStore.set.startDate(date.startOf('week'));
    handleClose();
  };

  // keep state store in sync with local calendar state
  useEffect(() => setDate(selectedDate), [selectedDate]);

  return (
    <>
      <Tooltip title={i18n.t('checklist-full-calendar.modal.heading')}>
        <IconButton
          id="checklist-full-calendar-menu-button"
          onClick={() => {
            analytics.track('Click', {
              element_id: 'checklist-full-calendar-menu-button',
              parent_id: 'Checklists',
              type: 'BUTTON'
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
          id="checklist-full-calendar-modal-container"
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            p: 3
          }}
        >
          <Typography variant="h6" component="h2">
            <Trans id="checklist-full-calendar.modal.heading">
              Select a date
            </Trans>
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateCalendar
              value={date}
              onChange={(newValue: Dayjs) => {
                setDate(newValue);
              }}
              slots={{
                day: CustomPickersDay // Custom day picker with future dates disabled
              }}
            />
          </LocalizationProvider>
          <Box
            display="flex"
            flexDirection="row"
            justifyContent="space-between"
          >
            <Button
              id="checklist-full-calendar-cancel-button"
              variant="text"
              onClick={handleClose}
            >
              <Trans id="checklist-full-calendar.modal.cancel">Cancel</Trans>
            </Button>
            <Button
              id="checklist-full-calendar-confirm-button"
              variant="contained"
              onClick={handleConfirm}
            >
              <Trans id="checklist-full-calendar.modal.confirm">Done</Trans>
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
}
