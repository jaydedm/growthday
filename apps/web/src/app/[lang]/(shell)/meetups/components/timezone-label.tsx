'use client';
import { useTimezoneSelect } from 'react-timezone-select';
import React, { useMemo } from 'react';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';
import dayjs from 'dayjs';
import { NoSsr } from '@mui/material';

export function TimezoneLabel() {
  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });

  const currentTimezone = useMemo(
    () => getTimezoneInfo(dayjs.tz().format('Z'), timezones),
    [timezones]
  );

  return <NoSsr>{!!currentTimezone && ` (${currentTimezone.abbrev})`}</NoSsr>;
}
