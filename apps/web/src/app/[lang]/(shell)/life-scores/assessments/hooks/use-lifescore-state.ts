'use client';

import { lifescoresStore } from '@/stores/lifescore-store';
import { useEffect, useMemo, useCallback } from 'react';
import {
  useCreateDailyLifescoreMutation,
  useCreateMonthlyLifescoreMutation
} from '../../api/create';
import { DailyScoreName, MonthlyScoreName } from '../constants/score-names';
import { LifescoreType } from '../constants/labels';
import upperFirst from 'lodash-es/upperFirst';
import { dailyHabits, DailyOrMonthlyHabit } from '../constants/daily-habits';
import { monthlyHabits } from '../constants/monthly-habits';

const scoreNameMap: Record<
  LifescoreType,
  typeof DailyScoreName | typeof MonthlyScoreName
> = {
  daily: DailyScoreName,
  monthly: MonthlyScoreName
};

const habitMap: Record<LifescoreType, Record<string, DailyOrMonthlyHabit>> = {
  daily: dailyHabits,
  monthly: monthlyHabits
};

export type UseLifescoreStateOptions = {
  parentId?: string | null;
};

export function useLifescoreState(
  lifescoreType: LifescoreType,
  { parentId }: UseLifescoreStateOptions = {}
) {
  const currentStep = lifescoresStore.useTracked.assessmentStep();
  const scores = lifescoresStore.useTracked.scores();

  const {
    mutateAsync: createDailyLifescore,
    isPending: isDailyPending,
    isSuccess: isDailySuccess
  } = useCreateDailyLifescoreMutation(parentId);

  const {
    mutateAsync: createMonthlyLifescore,
    isPending: isMonthlyPending,
    isSuccess: isMonthlySuccess
  } = useCreateMonthlyLifescoreMutation(parentId);

  useEffect(() => {
    return () => {
      lifescoresStore.set.resetState();
    };
  }, []);

  const isPending = isDailyPending || isMonthlyPending;
  const isSuccess = isDailySuccess || isMonthlySuccess;

  const habits = habitMap[lifescoreType];

  const scoresNames = useMemo(
    () =>
      Object.values(scoreNameMap[lifescoreType]) as Array<
        DailyScoreName | MonthlyScoreName
      >,
    [lifescoreType]
  );

  const currentScoreName = scoresNames[currentStep - 1];
  const currentHabit = habits[currentScoreName];
  const currentScore = scores[currentScoreName];

  const onScoreClick = useCallback(
    (scoreName: DailyScoreName | MonthlyScoreName, scoreValue: number) => {
      if (isPending) return;

      lifescoresStore.set.updateScore(scoreName, scoreValue);

      if (currentStep < scoresNames.length) {
        // If next step is available, set next step
        lifescoresStore.set.assessmentStep(currentStep + 1);
      } else {
        // If final step, submit the score
        if (window.analytics) {
          window.analytics.track('Click', {
            element_id: 'lifescore-button-group',
            type: 'BUTTON',
            lifescoreType,
            description: `${upperFirst(lifescoreType)} Assessment Completed`
          });
        }

        if (lifescoreType === 'daily') {
          createDailyLifescore();
        } else {
          createMonthlyLifescore();
        }
      }
    },
    [
      currentStep,
      isPending,
      createDailyLifescore,
      createMonthlyLifescore,
      lifescoreType,
      scoresNames.length
    ]
  );

  return {
    currentScoreName,
    currentHabit,
    currentStep,
    currentScore,
    onScoreClick,
    isPending,
    isSuccess,
    scoresNames,
    habits,
    scores
  };
}
