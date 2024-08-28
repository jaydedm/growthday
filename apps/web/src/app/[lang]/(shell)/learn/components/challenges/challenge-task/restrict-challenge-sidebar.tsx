'use client';
import { ParentEntityItem } from '@/api/entities/types';
import { RestrictChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/restrict-challenge-task';
import { useJoinChallenge } from '@/app/[lang]/(shell)/learn/challenges/hooks/use-join-challenge';
import { PropsWithChildren, useMemo } from 'react';
import { useGetChallengeProgress } from '@/api/challenges/get';
import { getSortedChallengeDays } from '../../../utils/challenge-utils';
import { ChallengeDayProgress } from '@/__generated__/API';

export type RestrictChallengeSidebarProps = {
  challenge: ParentEntityItem;
  // Current progress id based on ref in url
  progressId?: string;
  // Any active progress id other than the one being browsed
  activeProgressId?: string;
};

export function RestrictChallengeSidebar({
  challenge,
  progressId,
  children
}: PropsWithChildren<RestrictChallengeSidebarProps>) {
  const { handleJoin, currentProgressId } = useJoinChallenge({
    entity: challenge,
    progressId
  });
  const { data: progress } = useGetChallengeProgress(currentProgressId);

  const dayIndex = 0;
  const days = useMemo(() => getSortedChallengeDays(challenge), [challenge]);
  const dayProgress = useMemo(() => {
    const day = days.at(dayIndex);

    if (!day) {
      return null;
    }

    const dayProgress =
      progress?.children?.find(
        (dayProgress) => dayProgress?.entityId === day.slugId
      ) ?? null;
    return dayProgress;
  }, [days, progress?.children]) as ChallengeDayProgress | null;

  return (
    <RestrictChallengeTask
      onJoin={handleJoin}
      challenge={challenge}
      dayIndex={dayIndex}
      dayProgress={dayProgress}
      taskIndex={-1}
      challengeProgress={progress}
    >
      {children}
    </RestrictChallengeTask>
  );
}
