import React, { useState, useEffect, useRef } from 'react';
import dayjs from 'dayjs';
import { formatDuration } from '@/utils/format-duration';
import { useCurrentLocale } from '@/i18n';
import { Duration } from 'dayjs/plugin/duration';
import useStableCallback from '@/hooks/use-stable-callback';

type CountdownTimerProps = {
  timeLeft: Duration;
};

export const CountdownTimer = ({ timeLeft }: CountdownTimerProps) => {
  const [remainingTime, setRemainingTime] = useState(timeLeft);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locale = useCurrentLocale();

  const updateTimer = useStableCallback(() => {
    {
      if (remainingTime.asSeconds() <= 0) {
        setRemainingTime(dayjs.duration(0));
        return;
      }

      let nextUpdate: Duration;

      const now = dayjs.tz();

      if (remainingTime.asDays() >= 1) {
        nextUpdate = dayjs.duration(now.endOf('day').diff(now));
      } else if (remainingTime.asHours() >= 1) {
        nextUpdate = dayjs.duration(now.endOf('hour').diff(now));
      } else if (remainingTime.asMinutes() >= 1) {
        nextUpdate = dayjs.duration(now.endOf('minute').diff(now));
      } else {
        nextUpdate = dayjs.duration(1, 'second');
      }

      timerRef.current = setTimeout(() => {
        // When next update time has passed
        const newRemainingTime = remainingTime.subtract(nextUpdate);
        setRemainingTime(
          newRemainingTime.asMilliseconds() > 0
            ? newRemainingTime
            : dayjs.duration(0)
        );
        updateTimer();
      }, nextUpdate.asMilliseconds());
    }
  });

  useEffect(() => {
    setRemainingTime(timeLeft);
    updateTimer();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timeLeft, updateTimer]);

  return <>{formatDuration(remainingTime.asSeconds(), locale)}</>;
};
