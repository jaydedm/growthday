import { createStore } from 'zustand-x';

type LifescoresStore = {
  assessmentStep: number;
  scores: Record<string, number>;
};

export const lifescoresStore = createStore('lifescores')<LifescoresStore>({
  assessmentStep: 1,
  scores: {},
}).extendActions((set, get) => ({
  updateScore: (scoreName: string, scoreValue: number) => {
    const oldScores = get.scores();

    set.scores({
      ...oldScores,
      [scoreName]: scoreValue,
    });
  },
  resetState: () => {
    set.assessmentStep(1);
    set.scores({});
  },
}));
