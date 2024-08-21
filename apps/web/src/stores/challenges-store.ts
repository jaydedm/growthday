import { createStore } from 'zustand-x';
import setField from 'lodash/set';

type ChallengeStoreRecord = {
  progressId?: string;
};

type ChallengesStore = {
  challenge: Record<string, ChallengeStoreRecord>;
};

/**
 * A local state store for challenges.
 */
export const challengesStore = createStore('challenges')<ChallengesStore>({
  challenge: {}
}).extendActions((set) => ({
  setProgressId: (challengeId: string, progressId: string | undefined) => {
    set.state((draft) => {
      setField(draft, ['challenge', challengeId, 'progressId'], progressId);
    });
  }
}));
