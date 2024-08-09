'use client';

import { Plural } from '@lingui/macro';
import { useState, useEffect } from 'react';
import Typography from '@mui/material/Typography';

export type CreatedAtInfo = {
  time: number;
  timeUnit: 'seconds' | 'minutes' | 'hours' | 'days' | 'months' | 'years';
};

export const EntityCommentCreatedAtTime = ({
  commentCreatedAt
}: {
  commentCreatedAt: string;
}) => {
  const [createdAtInfo, setCreatedAtInfo] = useState(
    getCreatedAtInfo(commentCreatedAt)
  );

  useEffect(() => {
    recursivelyTrackTime(createdAtInfo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recursivelyTrackTime = (createdAtInfo: CreatedAtInfo) => {
    const delays = {
      seconds: 1000,
      minutes: 60 * 1000,
      hours: 60 * 60 * 1000,
      days: 24 * 60 * 60 * 1000,
      months: 30 * 24 * 60 * 60 * 1000,
      years: 365 * 24 * 60 * 60 * 1000
    };
    setTimeout(() => {
      const createdAtInfo = getCreatedAtInfo(commentCreatedAt);
      setCreatedAtInfo(createdAtInfo);
      recursivelyTrackTime(createdAtInfo);
    }, delays[createdAtInfo.timeUnit]);
  };

  return (
    <Typography variant="body1" sx={{ fontSize: '0.65rem' }}>
      {createdAtInfo.timeUnit === 'seconds' && (
        <Plural
          id="entity-comment.created-at-seconds-ago"
          value={createdAtInfo.time}
          one="1 second ago"
          other="# seconds ago"
        />
      )}
      {createdAtInfo.timeUnit === 'minutes' && (
        <Plural
          id="entity-comment.created-at-minutes-ago"
          value={createdAtInfo.time}
          one="1 minute ago"
          other="# minutes ago"
        />
      )}
      {createdAtInfo.timeUnit === 'hours' && (
        <Plural
          id="entity-comment.created-at-hours-ago"
          value={createdAtInfo.time}
          one="1 hour ago"
          other="# hours ago"
        />
      )}
      {createdAtInfo.timeUnit === 'days' && (
        <Plural
          id="entity-comment.created-at-days-ago"
          value={createdAtInfo.time}
          one="1 day ago"
          other="# days ago"
        />
      )}
      {createdAtInfo.timeUnit === 'months' && (
        <Plural
          id="entity-comment.created-at-months-ago"
          value={createdAtInfo.time}
          one="1 month ago"
          other="# months ago"
        />
      )}
      {createdAtInfo.timeUnit === 'years' && (
        <Plural
          id="entity-comment.created-at-years-ago"
          value={createdAtInfo.time}
          one="1 year ago"
          other="# years ago"
        />
      )}
    </Typography>
  );
};

const getCreatedAtInfo = (createdAtDate: string) => {
  const createdAtMilli = Date.now() - +new Date(createdAtDate);

  const seconds = createdAtMilli * (1 / 1000);
  const minutes = seconds * (1 / 60);
  const hours = minutes * (1 / 60);
  const days = hours * (1 / 24);
  const months = days * (1 / 30);
  const years = months * (1 / 12);

  const times = { seconds, minutes, hours, days, months, years };

  let time: CreatedAtInfo['time'] = 0;
  let timeUnit: CreatedAtInfo['timeUnit'] = 'seconds';

  for (const [unit, value] of Object.entries(times)) {
    if (value >= 1) {
      time = Math.floor(value);
      timeUnit = unit as CreatedAtInfo['timeUnit'];
    }
  }

  return {
    time,
    timeUnit
  } as CreatedAtInfo;
};
