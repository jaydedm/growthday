import dayjs from 'dayjs';
import { authStore } from '@/stores/auth-store';
import { usePathname, useRouter } from 'next/navigation';
import { v4 as uuidV4 } from 'uuid';
import { useEffect } from 'react';
import { useJoinChallengeMutation } from '@/api/challenges/join';
import { ParentEntityItem } from '@/api/entities/types';
import useStableCallback from '@/hooks/use-stable-callback';
import { challengesStore } from '@/stores/challenges-store';

export type UseJoinChallengeOptions = {
  entity: ParentEntityItem;
  progressId?: string;
};

export function useJoinChallenge({
  entity,
  progressId: progressIdProp
}: UseJoinChallengeOptions) {
  const challengeStartTime = dayjs.tz(entity.startTime);
  const isSignedIn = authStore.useTracked.isSignedIn();
  const router = useRouter();
  const pathname = usePathname();
  const currentProgressId =
    challengesStore.useTracked.challenge()[entity.slugId]?.progressId;
  const setCurrentProgressId = challengesStore.set.setProgressId;

  const userId = authStore.useTracked.userId();
  const { mutateAsync: joinChallenge, isPending: isJoining } =
    useJoinChallengeMutation();

  useEffect(() => {
    setCurrentProgressId(entity.slugId, progressIdProp);
  }, [entity.slugId, progressIdProp, setCurrentProgressId]);

  const handleJoin = useStableCallback(async () => {
    if (!isSignedIn) {
      router.push('/sign-in');
      return;
    }
    let startTime = dayjs.tz();

    if (challengeStartTime.isAfter(startTime)) {
      startTime = challengeStartTime;
    }

    const endTime = dayjs
      .tz(startTime)
      .add(entity.children.entities.length, 'days')
      .subtract(1, 'milliseconds');

    const children = entity.children.entities.map((day, index) => ({
      id: uuidV4(),
      startTime: startTime.add(index, 'days').toISOString(),
      completeTime: null,
      entityId: day.slugId,
      coinsEarned: 0,
      children: day.children.entities.map((task) => ({
        id: uuidV4(),
        completeTime: null,
        entityId: task.slugId
      }))
    }));

    const newProgress = await joinChallenge({
      entityId: entity.slugId,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      coinsEarned: 0,
      owner: userId,
      completeTime: null,
      children
    });

    setCurrentProgressId(entity.slugId, newProgress.id);
    router.replace(`${pathname}?ref=${newProgress.id}`);
    router.refresh();
  });

  return { currentProgressId, handleJoin, isJoining };
}
