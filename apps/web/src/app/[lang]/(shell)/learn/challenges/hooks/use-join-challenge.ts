'use client';

import { useJoinChallengeMutation } from '@/api/challenges/join';
import { ParentEntityItem } from '@/api/entities/types';
import { useCleanPathname } from '@/hooks/use-clean-pathname';
import useStableCallback from '@/hooks/use-stable-callback';
import { useAuthStore } from '@/stores/auth-store-provider';
import { challengesStore } from '@/stores/challenges-store';
import dayjs from 'dayjs';
import { useRouter } from '@/hooks/use-router';
import { v4 as uuidV4 } from 'uuid';
import {
  calculateChallengeStartTime,
  getSortedChallengeDays,
  isChallengeEvergreen
} from '../../utils/challenge-utils';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';

export type UseJoinChallengeOptions = {
  entity: ParentEntityItem;
};

export function useJoinChallenge({ entity }: UseJoinChallengeOptions) {
  const authStore = useAuthStore();
  const { startTime: challengeStartTime } = calculateChallengeStartTime(entity);
  const isSignedIn = authStore.useTracked.isSignedIn();
  const router = useRouter();
  const pathname = useCleanPathname();

  const userId = authStore.useTracked.userId();

  const { mutateAsync: joinChallenge, isPending: isJoining } =
    useJoinChallengeMutation();

  const { isEntitled, showUpsell, isLoading } = useUpsellOffering({
    requiredEntitlements: (entity.requiredEntitlements as string[]) || []
  });

  const handleJoin = useStableCallback(async () => {
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }

    if (isLoading) {
      return;
    }

    if (!isEntitled) {
      showUpsell();
      return;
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

    challengesStore.set.setProgressId(entity.id, newProgress.id);
    challengesStore.set.setWelcomeVideoVisible(entity.id, true);
    router.replace(`${pathname}?ref=${newProgress.id}`);
    router.refresh();
  });

  return { handleJoin, isJoining };
}
