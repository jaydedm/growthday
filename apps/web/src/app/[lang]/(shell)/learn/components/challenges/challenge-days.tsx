import React, { useMemo, useState } from 'react';
import { ChallengeProgress } from '@/api/challenges/types';
import { ParentEntityItem } from '@/api/entities/types';
import { keyBy, sortBy } from 'lodash-es';
import { ChallengeDayTabs } from './challenge-day-tabs';
import { ChallengeDay } from './challenge-day';
import { ChallengeDayProgress } from '@/__generated__/API';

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
  const days = useMemo(
    () => sortBy(entity.children.entities, (child) => child.order),
    [entity.children.entities]
  );

  const progressMap = useMemo(
    () => keyBy(progress?.children, 'entityId'),
    [progress?.children]
  ) as Record<ParentEntityItem['slugId'], ChallengeDayProgress>;

  const lastCompletedIndex = useMemo(() => {
    const lastCompletedDay = days.findIndex(
      (day) => !!progressMap[day.slugId]?.completeTime
    );

    if (lastCompletedDay !== -1 && lastCompletedDay + 1 < days.length) {
      return lastCompletedDay + 1;
    }

    return 0;
  }, [progressMap, days]);

  const [activeTab, setActiveTab] = useState(lastCompletedIndex);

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
