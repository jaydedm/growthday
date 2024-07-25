import { LifescoreType } from '@/app/[lang]/(shell)/life-scores/assessments/constants/labels';
import { createStore } from 'zustand-x';

type LifescoresStore = {
  assessmentStep: number;
  scores: Record<string, number>;
  lifescoreTypeHistoryFilter: LifescoreType | undefined;
  lifescoreMetricHistoryFilter: string;
  dayRangeHistoryFilter: number;
  lifescoreDataIsChanging: boolean;
};

export const lifescoresStore = createStore('lifescores')<LifescoresStore>({
  assessmentStep: 1,
  scores: {},
  lifescoreDataIsChanging: false,
  lifescoreTypeHistoryFilter: undefined, // initially defined by query param
  lifescoreMetricHistoryFilter: 'all',
  dayRangeHistoryFilter: 7
}).extendActions((set, get) => ({
  updateScore: (scoreName: string, scoreValue: number) => {
    const oldScores = get.scores();

    set.scores({
      ...oldScores,
      [scoreName]: scoreValue
    });
  },
  resetState: () => {
    set.assessmentStep(1);
    set.scores({});
  },
  resetFilters: () => {
    set.lifescoreTypeHistoryFilter(undefined);
    set.lifescoreMetricHistoryFilter('all');
    set.dayRangeHistoryFilter(7);
  },
  updateLifescoreTypeHistoryFilter: (lifescoreType: LifescoreType) => {
    set.lifescoreMetricHistoryFilter('all');
    set.dayRangeHistoryFilter(7);
    set.lifescoreTypeHistoryFilter(lifescoreType);
  },
  setLifescoreMetricHistoryFilter: (metricFilter: string) =>
    set.lifescoreMetricHistoryFilter(metricFilter),
  setDayRangeFilter: (dayRange: number) => set.dayRangeHistoryFilter(dayRange)
}));
