'use client'
import dayjs from 'dayjs';
import { Plural, Trans } from '@lingui/macro';
import { Typography } from '@mui/material';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { AccessTime } from '@mui/icons-material';
import { TimezoneLabel } from '../../../components/timezone-label';

export type MeetupTimeProps = {
  meetup: MeetupSelectedSet;
  duration: number;
}

export function MeetupTime({ meetup, duration }: MeetupTimeProps) {
  const startTime = dayjs.utc(meetup.startTime).tz().format('h:mm A');
  const endTime = dayjs.utc(meetup.startTime).tz().add(duration, 'minutes').format('h:mm A');
  const shouldShowEndTime = duration !== 0;
  
  return (
    <Typography variant="body2" alignItems={'center'} display={'flex'}>
      <AccessTime
        fontSize="small"
        sx={{ mr: 0.5, display: 'inline-block' }}
      />
      {shouldShowEndTime ? (
        <>
          <Trans id="meetups.details.startTime">
            {startTime} TO {endTime}
          </Trans>
          <TimezoneLabel wrapper="none" />
        </>
      ) : (
        <Plural
          id="meetups.details.duration"
          value={duration}
          one="# minute"
          other="# minutes"
        />
      )}
    </Typography>
  )
}