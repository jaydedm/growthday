'use client'

import { useMemo } from 'react';
import dayjs from 'dayjs';
import { useTimezoneSelect } from 'react-timezone-select';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import CalendarIcon from '@mui/icons-material/CalendarTodayOutlined';
import ClockIcon from '@mui/icons-material/ScheduleOutlined';
import { EntityItem } from '@/api/entities/types';
import { authStore } from '@/stores/auth-store';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';

type LiveEventDatetimeProps = {
  entity: EntityItem
}

export function LiveEventDatetime({ entity }: LiveEventDatetimeProps) {
  const user = authStore.useTracked.user();
  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });
  const userTimezone = useMemo(
    () => getTimezoneInfo(user?.zoneinfo, timezones),
    [timezones, user?.zoneinfo]
  );

  return (
    <Stack id="live-event-upcoming-datetime" direction="row" sx={{ mt: 1 }} spacing={3}>

      <Box id="live-event-upcoming-date" display="flex" flexDirection="row" alignItems="center" lineHeight="24px">
        <CalendarIcon sx={{ color: 'text.secondary', fontSize: '20px', mr: 1 }} />
        <Typography fontSize="16px">
          {dayjs.tz(entity.startTime).format('ddd, MMM D, YYYY')}
        </Typography>
      </Box>

      <Box id="live-event-upcoming-time" display="flex" flexDirection="row" alignItems="center" lineHeight="24px">
        <ClockIcon sx={{ color: 'text.secondary', fontSize: '20px', mr: 1 }} />
        <Typography fontSize="16px">
          {dayjs.tz(entity.startTime).format('h:mmA')} {userTimezone?.abbrev}
        </Typography>
      </Box>
      
    </Stack>
  )
}