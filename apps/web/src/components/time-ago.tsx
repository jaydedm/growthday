import { useCurrentLocale } from '@/i18n';
import {
  calculateNextUpdate,
  DurationFormat,
  formatDuration
} from '@/utils/format-duration';
import { Trans } from '@lingui/macro';
import dayjs from 'dayjs';
import { useCallback, useEffect, useRef, useState } from 'react';

export type TimeAgoProps = {
  time: dayjs.ConfigType;
  format?: DurationFormat;
};

export function TimeAgo({ time, format = 'human' }: TimeAgoProps) {
  const timerRef = useRef<NodeJS.Timeout>();
  const locale = useCurrentLocale();

  const getElapsedSeconds = useCallback(() => {
    const now = dayjs();
    const startTime = dayjs(time);
    return Math.max(0, now.diff(startTime, 'second'));
  }, [time]);

  const [elapsedSeconds, setElapsedSeconds] = useState(getElapsedSeconds);

  useEffect(() => {
    setElapsedSeconds(getElapsedSeconds());
  }, [getElapsedSeconds, time]);

  useEffect(() => {
    if (elapsedSeconds < 0) {
      return;
    }

    const updateInterval = calculateNextUpdate(elapsedSeconds);

    timerRef.current = setTimeout(() => {
      const newElapsed = getElapsedSeconds();
      setElapsedSeconds(newElapsed);
    }, updateInterval);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [getElapsedSeconds, elapsedSeconds]);

  const formattedElapsedSeconds = formatDuration(
    elapsedSeconds,
    locale,
    format
  );

  return <Trans id="common.timeAgo">{formattedElapsedSeconds} ago</Trans>;
}
