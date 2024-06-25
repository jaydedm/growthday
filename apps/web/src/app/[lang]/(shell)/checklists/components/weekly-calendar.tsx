import { useState } from 'react';
import { useLingui } from '@lingui/react';
import dayjs, { Dayjs } from 'dayjs';
import { styled } from '@mui/material/styles';
import Box, { BoxProps } from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography, { TypographyProps } from '@mui/material/Typography';
import NavigatePreviousIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

interface CustomTypographyProps extends TypographyProps {
  selected?: boolean;
}

interface CircleContainerProps extends BoxProps {
  selected?: boolean;
}

// Styled component for the circular date container
const CircleContainer = styled(Box, {
  shouldForwardProp: (propName) => propName !== 'selected'
})<CircleContainerProps>(({ theme, selected }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '30px',
  height: '30px',
  borderRadius: '50%',
  backgroundColor: selected ? theme.palette.secondary.main : 'inherit',
  color: selected ? theme.palette.secondary.contrastText : 'inherit',
}));

// Styled component for the day of the week
const DayOfWeek = styled(Typography, {
  shouldForwardProp: (propName) => propName !== 'selected'
})<CustomTypographyProps>(({ theme, selected }) => ({
  color: selected ? theme.palette.secondary.main : 'inherit',
  fontWeight: selected ? '700' : 'auto',
  fontSize: '14px'
}));

// Styled component for the day of the month
const DayOfMonth = styled(Typography, {
  shouldForwardProp: (propName) => propName !== 'selected'
})<CustomTypographyProps>(({ theme, selected }) => ({
  color: selected ? theme.palette.secondary.contrastText : 'inherit',
  fontWeight: selected ? '700' : 'auto',
  fontSize: '14px'
}));

export default function WeeklyCalendar() {
  const { i18n } = useLingui();
  const [startDate, setStartDate] = useState<Dayjs>(dayjs().startOf('day'));
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs().startOf('day'));

  /**
   * Get the currently selected calendar week.
   * @param sunday the starting sunday of the calendar week
   * @returns an array of dayjs objects representing the calendar week
   */
  const getCalendarWeek = (sunday: Dayjs = dayjs()) => {
    return Array.from({ length: 7 }, (_, i) => sunday.add(i, 'day'));
  }

  /**
   * Add a11y keyboard equivalent to the calendar date onClick event.
   */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, action: () => void) => {
    // allow either enter or space key to simulate the mouse click
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  // Generate elements for each day in the calendar week
  const weekdayElements = getCalendarWeek(startDate.startOf('week')).map((calendarDate, i) => {
    const selected = calendarDate.isSame(selectedDate, 'day');
    return (
      <Tooltip
        key={`weekly-calendar-date-${i}`}
        title={calendarDate.format('dddd, LL')}
      >
        <Stack
          direction="column"
          tabIndex={0}
          role="button"
          onKeyDown={(event) => handleKeyDown(event, () => setSelectedDate(calendarDate))}
          onClick={() => setSelectedDate(calendarDate)}
          sx={{
            px: 1,
            '&:hover': {
              cursor: 'pointer'
            }
          }}
        >
          <DayOfWeek
            align="center"
            selected={selected}
          >
            {calendarDate.format('dd')}
          </DayOfWeek>
          <CircleContainer
            selected={selected}
          >
            <DayOfMonth
              align="center"
              component="span"
              selected={selected}
            >
              {calendarDate.date()}
            </DayOfMonth>
          </CircleContainer>
        </Stack>
      </Tooltip>
    )
  });

  return (
    <Paper sx={{ p: 2, mb: 3, overflow: 'hidden' }}>
      <Box display="flex" flexGrow={1} justifyContent="space-evenly" alignItems="center">
        <Paper elevation={3} sx={{ borderRadius: '30px' }}>
          <Tooltip title={i18n.t('weekly-calendar.aria.previous-week')}>
            <IconButton
              color="inherit"
              onClick={() => {
                setSelectedDate(prev => prev.subtract(7, 'day'));
                setStartDate(prev => prev.subtract(7, 'day'));
              }}
            >
              <NavigatePreviousIcon />
            </IconButton>
          </Tooltip>
        </Paper>
        <Box
          sx={{
            display: 'flex',
            flexGrow: 1,
            justifyContent: 'space-evenly',
            alignItems: 'center',
            overflow: 'hidden',
          }}
        >
          {weekdayElements}
        </Box>
        <Paper elevation={3} sx={{ borderRadius: '30px' }}>
          <Tooltip title={i18n.t('weekly-calendar.aria.next-week')}>
            <IconButton
              color="inherit"
              onClick={() => {
                setSelectedDate(prev => prev.add(7, 'day'));
                setStartDate(prev => prev.add(7, 'day'));
              }}
            >
              <NavigateNextIcon />
            </IconButton>
          </Tooltip>
        </Paper>
      </Box>
    </Paper>
  );
}
