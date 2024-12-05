'use client';
import { useTimezoneSelect } from 'react-timezone-select';
import React, { useMemo } from 'react';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';
import dayjs from 'dayjs';
import { NoSsr } from '@mui/material';

export type TimezoneLabelWrapper = 'parenthesis' | 'none';


export type TimezoneLabelProps = {
  wrapper?: TimezoneLabelWrapper; 
}

export function TimezoneLabel({ wrapper = 'parenthesis' }: TimezoneLabelProps) {
  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });

  const currentTimezone = useMemo(
    () => getTimezoneInfo(dayjs.tz().format('Z'), timezones),
    [timezones]
  );

  const label = currentTimezone
    ? wrapper === 'parenthesis'
      ? ` (${currentTimezone.abbrev})`
      : ` ${currentTimezone.abbrev}`
    : null;

  return <NoSsr>{!!currentTimezone && label}</NoSsr>;
}
