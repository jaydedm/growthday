'use client'

import { useMemo } from 'react';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useTimezoneSelect } from 'react-timezone-select';
import { Trans } from '@lingui/macro';
import { EntityItem } from '@/api/entities/types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useOnUpdateEntity } from '@/api/entities/use-on-update-entity';
import { PageTitle } from '@/components/page-title';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { EntityLiveState } from '@/__generated__/API';
import CalendarIcon from '@mui/icons-material/CalendarTodayOutlined';
import ClockIcon from '@mui/icons-material/ScheduleOutlined';
import { authStore } from '@/stores/auth-store';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';

dayjs.extend(utc);
dayjs.extend(timezone);

export type LiveEventHeaderProps = {
  entity: EntityItem;
};

export function LiveEventHeader({ entity }: LiveEventHeaderProps) {

  const { data: liveEvent } = useGetEntity({ slugId: entity?.slugId });

  useOnUpdateEntity({ slugId: entity.slugId });

  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });

  const user = authStore.useTracked.user();

  const userTimezone = useMemo(
    () => getTimezoneInfo(user?.zoneinfo, timezones),
    [timezones, user?.zoneinfo]
  );

  const handleClickRSVP = async () => { }

  return (
    <Box id="live-event-header">

      <Box
        id="live-event-header-title-row"
        display="flex"
        flexDirection="row"
        justifyContent="space-between"
      >
        <PageTitle title={liveEvent?.title} />

        {liveEvent?.liveState === EntityLiveState.UPCOMING && (
          <Button
            variant="contained"
            onClick={handleClickRSVP}
          >
            <Trans id="common.rsvp">RSVP</Trans>
          </Button>
        )}
      </Box>

      {liveEvent?.liveState === EntityLiveState.UPCOMING && (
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
      )}

    </Box>
  )
}