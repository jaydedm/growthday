'use client';

import { lifescoresStore } from '@/stores/lifescore-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DailyScoreName,
  MonthlyScoreName,
} from '../assessments/constants/score-names';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useRouter } from 'next/navigation';
import {
  dailyLifescoreQueryKey,
  lifescoreHistoryQueryKeyPrefix,
  monthlyLifescoresQueryKey,
} from './read';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  ShouldNotAddCoinsCallback,
  useCreateGrowthCoinTransactionMutation,
} from '@/api/growth-coin-transactions/create';
import dayjs from 'dayjs';
import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent,
} from '@/__generated__/API';

const shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback = ({
  mostRecentTransactionBySourceEvent,
}) => {
  if (!mostRecentTransactionBySourceEvent) return false;

  const mostRecentTransactionCreatedAt = dayjs(
    mostRecentTransactionBySourceEvent.createdAt
  );

  return dayjs().isSame(mostRecentTransactionCreatedAt, 'day');
};

export const useCreateDailyLifescoreMutation = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  const onError = () =>
    snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));

  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();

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
    onError,
    onSuccess: () => {
      createGrowthCoinTransaction({
        shouldNotAddCoinsCallback,
        coinsAdded: 1,
        source: GrowthCoinTransactionSource.LIFESCORE,
        sourceEvent:
          GrowthCoinTransactionSourceEvent.DAILY_LIFESCORE_ASSESSMENT_COMPLETED,
        analyticsElementId: 'lifescore-button-group',
      });
    },
    onSettled: () => {
      router.replace(
        '/life-scores/assessments/history?initialLifescoreType=daily'
      );
    },
  });
};

export const useCreateMonthlyLifescoreMutation = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  const onError = () =>
    snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));

  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();

  return useMutation({
    mutationFn: async () => {
      const scores = lifescoresStore.get.scores();
      const MAX_SCORE = 10 * 10;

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
    onError,
    onSuccess: () => {
      createGrowthCoinTransaction({
        shouldNotAddCoinsCallback,
        coinsAdded: 1,
        source: GrowthCoinTransactionSource.LIFESCORE,
        sourceEvent:
          GrowthCoinTransactionSourceEvent.WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED,
        analyticsElementId: 'lifescore-button-group',
      });
    },
    onSettled: () => {
      router.replace(
        '/life-scores/assessments/history?initialLifescoreType=monthly'
      );
    },
  });
};
