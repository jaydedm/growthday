import dayjs from 'dayjs';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  formatDuration,
  calculateNextUpdate,
  DurationFormat
} from '@/utils/format-duration';
import { useCurrentLocale } from '@/i18n';

export type CountdownTimerProps = {
  time: dayjs.ConfigType;
  format?: DurationFormat;
};

export function CountdownTimer({
  time,
  format = 'HH:mm:ss'
}: CountdownTimerProps) {
  const timerRef = useRef<NodeJS.Timeout>();
  const locale = useCurrentLocale();

  const getRemainingSeconds = useCallback(() => {
    const now = dayjs();
    const endTime = dayjs(time);
    return Math.max(0, endTime.diff(now, 'second'));
  }, [time]);

  const [remainingSeconds, setRemainingSeconds] = useState(getRemainingSeconds);

  useEffect(() => {
    setRemainingSeconds(getRemainingSeconds());
  }, [getRemainingSeconds, time]);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      return;
    }

    const updateInterval = calculateNextUpdate(remainingSeconds);

    timerRef.current = setTimeout(() => {
      const newRemaining = getRemainingSeconds();
      setRemainingSeconds(newRemaining);
    }, updateInterval);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [getRemainingSeconds, remainingSeconds]);

  return <>{formatDuration(remainingSeconds, locale, format)}</>;
}
