'use client';

import { EntityItem } from '@/api/entities/types';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';
import { useAuthStore } from '@/stores/auth-store-provider';
import CalendarIcon from '@mui/icons-material/CalendarTodayOutlined';
import ClockIcon from '@mui/icons-material/ScheduleOutlined';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useMemo } from 'react';
import { useTimezoneSelect } from 'react-timezone-select';

dayjs.extend(utc);
dayjs.extend(timezone);

type LiveEventDatetimeProps = {
  entity: EntityItem;
};

export function LiveEventDatetime({ entity }: LiveEventDatetimeProps) {
  const authStore = useAuthStore();
  const user = authStore.useTracked.user();
  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });

  const userTimezone = useMemo(
    () => getTimezoneInfo(user?.zoneinfo, timezones),
    [timezones, user?.zoneinfo]
  );

  // Fallback to 'UTC' if no user timezone is available
  const timezoneToUse = userTimezone?.value || dayjs.tz.guess();
  const localStartTime = dayjs.utc(entity.startTime).tz(timezoneToUse);

  return (
    <Stack
      id="live-event-upcoming-datetime"
      direction="row"
      sx={{ mt: 1 }}
      spacing={3}
    >
      <Box
        id="live-event-upcoming-date"
        display="flex"
        flexDirection="row"
        alignItems="center"
        lineHeight="24px"
      >
        <CalendarIcon
          sx={{ color: 'text.secondary', fontSize: '20px', mr: 1 }}
        />
        <Typography fontSize="16px">
          {localStartTime.format('ddd, MMM D, YYYY')}
        </Typography>
      </Box>

      <Box
        id="live-event-upcoming-time"
        display="flex"
        flexDirection="row"
        alignItems="center"
        lineHeight="24px"
      >
        <ClockIcon sx={{ color: 'text.secondary', fontSize: '20px', mr: 1 }} />
        <Typography fontSize="16px">
          {localStartTime.format('h:mmA')} {userTimezone?.abbrev || 'UTC'}
        </Typography>
      </Box>
    </Stack>
  );
}
