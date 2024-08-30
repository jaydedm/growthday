import React, { useEffect, useMemo, useState } from 'react';
import { ChallengeProgress } from '@/api/challenges/types';
import { ParentEntityItem } from '@/api/entities/types';
import { keyBy, sortBy } from 'lodash-es';
import { ChallengeDayTabs } from './challenge-day-tabs';
import { ChallengeDay } from './challenge-day';
import { ChallengeDayProgress } from '@/__generated__/API';
import dayjs from 'dayjs';
import {
  getSortedChallengeDays,
  isChallengeComplete
} from '../../utils/challenge-utils';
import useStableCallback from '@/hooks/use-stable-callback';

export type ChallengeDaysProps = {
  entity: ParentEntityItem;
  progress: ChallengeProgress | null | undefined;
  handleJoin(): void | Promise<void>;
};

export function ChallengeDays({
  entity,
  progress,
  handleJoin
}: ChallengeDaysProps) {
  const days = useMemo(() => getSortedChallengeDays(entity), [entity]);

  const progressMap = useMemo(
    () => keyBy(progress?.children, 'entityId'),
    [progress?.children]
  ) as Record<ParentEntityItem['slugId'], ChallengeDayProgress>;

  // Calculate the day that should be shown to the striver based on progress
  // Shows the latest unlocked day, falls back to first day. If challenge is over, first day
  // is the active day
  const calculateActiveDay = useStableCallback(() => {
    if (isChallengeComplete(progress)) {
      return 0;
    }

    const lastDay = days.findLastIndex((day) => {
      const startTime = progressMap[day.slugId]?.startTime;
      return !!startTime && dayjs.utc(startTime).tz().isBefore(dayjs.tz());
    });

    return lastDay === -1 ? 0 : lastDay;
  });

  const [activeTab, setActiveTab] = useState(0);
  const hasProgress = !!progress;
  useEffect(() => {
    if (hasProgress) {
      setActiveTab(calculateActiveDay());
    }
  }, [calculateActiveDay, hasProgress]);

  const activeDay = days.at(activeTab) ?? null;
  const activeDayProgress = activeDay
    ? (progressMap[activeDay.slugId] ?? null)
    : null;

  return (
    <>
      <ChallengeDayTabs
        days={days}
        progressMap={progressMap}
        tab={activeTab}
        onChange={setActiveTab}
      />
      {activeDay && (
        <ChallengeDay
          challenge={entity}
          dayIndex={activeTab}
          handleJoin={handleJoin}
          day={activeDay}
          challengeProgress={progress}
          dayProgress={activeDayProgress}
        />
      )}
    </>
  );
}
