'use client';

import { lifescoresStore } from '@/stores/lifescore-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DailyScoreName,
  MonthlyScoreName,
  WeeklyScoreName,
} from '../assessments/constants/score-names';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useRouter } from 'next/navigation';
import {
  dailyLifescoreQueryKey,
  lifescoreHistoryQueryKeyPrefix,
  monthlyLifescoresQueryKey,
  weeklyLifescoreQueryKey,
} from './read';

export const useCreateDailyLifescoreMutation = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();

  return useMutation({
    mutationFn: async () => {
      const scores = lifescoresStore.get.scores();
      const MAX_SCORE = 5 * 10;

      const averageScorePercentage = Math.ceil(
        (Object.values(scores).reduce((acc, score) => acc + score, 0) /
          MAX_SCORE) *
        100
      );

      await graphqlClient.models.DailyLifescore.create({
        clarityScore: scores[DailyScoreName.clarity],
        energyScore: scores[DailyScoreName.energy],
        necessityScore: scores[DailyScoreName.necessity],
        productivityScore: scores[DailyScoreName.productivity],
        influenceScore: scores[DailyScoreName.influence],
        courageScore: scores[DailyScoreName.courage],
        movementScore: scores[DailyScoreName.movement],
        moodScore: scores[DailyScoreName.mood],
        sleepScore: scores[DailyScoreName.sleep],
        nutritionScore: scores[DailyScoreName.nutrition],
        averageScorePercentage,
        createdAt: new Date().toISOString(),
      });

      await Promise.allSettled([
        queryClient.removeQueries({
          queryKey: dailyLifescoreQueryKey,
        }),
        queryClient.removeQueries({
          queryKey: [lifescoreHistoryQueryKeyPrefix],
        }),
      ]);

    },
    onError: (err) => {
      console.error(err);
    },
    onSettled: () => {
      router.replace('/life-scores/assessments/history?initialLifescoreType=daily');
    }
  });
};

export const useCreateWeeklyLifescoreMutation = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const graphqlClient = useGraphqlClient();

  return useMutation({
    mutationFn: async () => {
      const scores = lifescoresStore.get.scores();
      const MAX_SCORE = 5 * 6;

      const averageScorePercentage = Math.ceil(
        (Object.values(scores).reduce((acc, score) => acc + score, 0) /
          MAX_SCORE) *
        100
      );

      await graphqlClient.models.WeeklyLifescore.create({
        averageScorePercentage,
        createdAt: new Date().toISOString(),
        clarityScore: scores[WeeklyScoreName.clarity],
        energyScore: scores[WeeklyScoreName.energy],
        necessityScore: scores[WeeklyScoreName.necessity],
        productivityScore: scores[WeeklyScoreName.productivity],
        influenceScore: scores[WeeklyScoreName.influence],
        courageScore: scores[WeeklyScoreName.courage],
      });

      queryClient.invalidateQueries({
        queryKey: weeklyLifescoreQueryKey,
      });
      router.replace('/life-scores/assessments/history?initialLifescoreType=weekly');
    },
    onError: (err) => {
      console.error(err);
    },
  });
};

export const useCreateMonthlyLifescoreMutation = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const graphqlClient = useGraphqlClient();

  return useMutation({
    mutationFn: async () => {
      const scores = lifescoresStore.get.scores();
      const MAX_SCORE = 5 * 10;

      const averageScorePercentage = Math.ceil(
        (Object.values(scores).reduce((acc, score) => acc + score, 0) /
          MAX_SCORE) *
        100
      );

      await graphqlClient.models.MonthlyLifescore.create({
        averageScorePercentage,
        createdAt: new Date().toISOString(),
        healthScore: scores[MonthlyScoreName.health],
        mentalAndEmotionalScore: scores[MonthlyScoreName.mentalAndEmotional],
        partnerAndLoveScore: scores[MonthlyScoreName.partnerAndLove],
        familyScore: scores[MonthlyScoreName.family],
        friendScore: scores[MonthlyScoreName.friends],
        missionScore: scores[MonthlyScoreName.mission],
        experienceScore: scores[MonthlyScoreName.experiences],
        spiritScore: scores[MonthlyScoreName.spirit],
        financeScore: scores[MonthlyScoreName.finances],
        learningScore: scores[MonthlyScoreName.learning],
      });

      await Promise.allSettled([
        queryClient.removeQueries({
          queryKey: monthlyLifescoresQueryKey,
        }),
        queryClient.removeQueries({
          queryKey: [lifescoreHistoryQueryKeyPrefix],
        }),
      ]);
    },
    onError: (err) => {
      console.error(err);
    },
    onSettled: () => {
      router.replace('/life-scores/assessments/history?initialLifescoreType=monthly');
    }
  });
};
