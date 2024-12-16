'use client';

import { useJoinChallengeMutation } from '@/api/challenges/join';
import { ParentEntityItem } from '@/api/entities/types';
import useStableCallback from '@/hooks/use-stable-callback';
import { authStore } from '@/stores/auth-store';
import { challengesStore } from '@/stores/challenges-store';
import dayjs from 'dayjs';
import { useRouter } from '@/hooks/use-router';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { v4 as uuidV4 } from 'uuid';
import {
  calculateChallengeStartTime,
  getSortedChallengeDays,
  isChallengeEvergreen
} from '../../utils/challenge-utils';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';

export type UseJoinChallengeOptions = {
  entity: ParentEntityItem;
  progressId?: string;
};

export function useJoinChallenge({
  entity,
  progressId: progressIdProp
}: UseJoinChallengeOptions) {
  const { startTime: challengeStartTime } = calculateChallengeStartTime(entity);
  const isSignedIn = authStore.useTracked.isSignedIn();
  const router = useRouter();
  const pathname = usePathname();
  const currentProgressId =
    challengesStore.useTracked.challenge()[entity.id]?.progressId;
  const setCurrentProgressId = challengesStore.set.setProgressId;
  const setWelcomeModalVisible = challengesStore.set.setWelcomeVideoVisible;

  const userId = authStore.useTracked.userId();

  const { mutateAsync: joinChallenge, isPending: isJoining } =
    useJoinChallengeMutation();

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: entity.requiredEntitlements as string[] || []
  });

  useEffect(() => {
    setCurrentProgressId(entity.id, progressIdProp);
  }, [entity.id, progressIdProp, setCurrentProgressId]);

  const handleJoin = useStableCallback(async () => {
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }

    if (!isEntitled) {
      showUpsell();
    }

    // When the challenge is evergreen, progress should start at beginning of the current day
    // And each day is unlocked subsequently in 24h increments. For future/live challenges,
    // progress starts when the challenge starts and then days unlock on 24h increments. If someone joins in the middle when
    // challenge is live, past days so far are unlocked
    const startTime = isChallengeEvergreen(entity).isEvergreen
      ? dayjs.tz().startOf('day')
      : challengeStartTime;

    const sortedDays = getSortedChallengeDays(entity);
    const endTime = dayjs
      .tz(startTime)
      .add(sortedDays.length, 'days')
      .subtract(1, 'milliseconds');

    const children = sortedDays.map((day, index) => ({
      id: uuidV4(),
      startTime: startTime.add(index, 'days').toISOString(),
      completeTime: null,
      entityId: day.id,
      coinsEarned: 0,
      children: day.children.entities.map((task) => ({
        id: uuidV4(),
        completeTime: null,
        entityId: task.id
      }))
    }));

    const newProgress = await joinChallenge({
      entityId: entity.id,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      coinsEarned: 0,
      owner: userId,
      completeTime: null,
      children
    });

    setCurrentProgressId(entity.id, newProgress.id);
    setWelcomeModalVisible(entity.id, true);
    router.replace(`${pathname}?ref=${newProgress.id}`);
    router.refresh();
  });

  return { currentProgressId, handleJoin, isJoining };
}
