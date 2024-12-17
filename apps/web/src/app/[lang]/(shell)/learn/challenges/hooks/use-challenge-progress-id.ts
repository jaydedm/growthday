import { challengesStore } from '@/stores/challenges-store';

export function useChallengeProgressId(
  entityId: string,
  initialProgressId: string | undefined
) {
  const challengeProgressMap = challengesStore.useTracked.challenge();
  return challengeProgressMap[entityId]?.progressId || initialProgressId;
}
