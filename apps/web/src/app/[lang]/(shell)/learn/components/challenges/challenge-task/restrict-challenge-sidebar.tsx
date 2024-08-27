'use client';
import { ParentEntityItem } from '@/api/entities/types';
import { RestrictChallengeTask } from '@/app/[lang]/(shell)/learn/components/challenges/restrict-challenge-task';
import { useJoinChallenge } from '@/app/[lang]/(shell)/learn/challenges/hooks/use-join-challenge';
import { PropsWithChildren } from 'react';
import { useGetChallengeProgress } from '@/api/challenges/get';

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

  return (
    <RestrictChallengeTask
      onJoin={handleJoin}
      challenge={challenge}
      dayIndex={0}
      taskIndex={-1}
      challengeProgress={progress}
    >
      {children}
    </RestrictChallengeTask>
  );
}
