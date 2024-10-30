'use client';

import { Plural } from '@lingui/macro';
import Typography from '@mui/material/Typography';
import { useEffect, useMemo, useState } from 'react';

export type CreatedAtInfo = {
  time: number;
  timeUnit: 'seconds' | 'minutes' | 'hours' | 'days' | 'months' | 'years';
};

export type EntityCommentCreatedAtTimeProps = {
  commentCreatedAt: string;
  sx: {};
};

export const EntityCommentCreatedAtTime = ({
  commentCreatedAt,
  sx = {}
}: EntityCommentCreatedAtTimeProps) => {
  const initialCreatedAtInfo = useMemo(
    () => calculateTimeDifference(commentCreatedAt),
    [commentCreatedAt]
  );

  const [createdAtInfo, setCreatedAtInfo] = useState(initialCreatedAtInfo);

  useEffect(() => {
    const interval = calculateUpdateInterval(createdAtInfo.timeUnit);

    const timer = setInterval(() => {
      const newCreatedAtInfo = calculateTimeDifference(commentCreatedAt);
      setCreatedAtInfo(newCreatedAtInfo);
    }, interval);

    return () => clearInterval(timer);
  }, [createdAtInfo.timeUnit, commentCreatedAt]);

  const sxProps = { fontSize: '0.75rem', ...sx };
  return (
    <Typography variant="body1" sx={sxProps}>
      <Plural
        id={`entity-comment.created-at-${createdAtInfo.timeUnit}-ago`}
        value={createdAtInfo.time}
        one={`1 ${createdAtInfo.timeUnit.slice(0, -1)} ago`}
        other={`# ${createdAtInfo.timeUnit} ago`}
      />
    </Typography>
  );
};

// Helper function to calculate the time difference
const calculateTimeDifference = (createdAtDate: string): CreatedAtInfo => {
  const elapsedMilliseconds = Date.now() - new Date(createdAtDate).getTime();

  const seconds = elapsedMilliseconds / 1000;
  const minutes = seconds / 60;
  const hours = minutes / 60;
  const days = hours / 24;
  const months = days / 30;
  const years = days / 365;

  if (years >= 1) {
    return { time: Math.floor(years), timeUnit: 'years' };
  } else if (months >= 1) {
    return { time: Math.floor(months), timeUnit: 'months' };
  } else if (days >= 1) {
    return { time: Math.floor(days), timeUnit: 'days' };
  } else if (hours >= 1) {
    return { time: Math.floor(hours), timeUnit: 'hours' };
  } else if (minutes >= 1) {
    return { time: Math.floor(minutes), timeUnit: 'minutes' };
  } else {
    return { time: Math.floor(seconds), timeUnit: 'seconds' };
  }
};

// Helper function to determine update interval based on the time unit
const calculateUpdateInterval = (timeUnit: CreatedAtInfo['timeUnit']) => {
  const intervals = {
    seconds: 1000, // Update every second
    minutes: 60 * 1000, // Update every minute
    hours: 60 * 60 * 1000, // Update every hour
    days: 24 * 60 * 60 * 1000, // Update every day
    months: 30 * 24 * 60 * 60 * 1000, // Update every month
    years: 365 * 24 * 60 * 60 * 1000 // Update every year
  };

  return intervals[timeUnit];
};
