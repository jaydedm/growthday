'use client';

import { lifescoresStore } from '@/stores/lifescore-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  DailyScoreName,
  MonthlyScoreName
} from '../assessments/constants/score-names';
import { useGraphqlClient } from '@/libs/amplify/client';
import { lifescoreHistoryQueryKeyPrefix } from './read';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  ShouldNotAddCoinsCallback,
  useCreateGrowthCoinTransactionMutation
} from '@/api/growth-coin-transactions/create';
import dayjs from 'dayjs';
import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent
} from '@/__generated__/API';

const shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback = ({
  mostRecentTransactionBySource
}) => {
  if (!mostRecentTransactionBySource) return false;

  const mostRecentTransactionCreatedAt = dayjs(
    mostRecentTransactionBySource.createdAt
  );

  return dayjs().isSame(mostRecentTransactionCreatedAt, 'day');
};

export const useCreateDailyLifescoreMutation = (parentId?: string | null) => {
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

      const { data, errors } = await graphqlClient.models.DailyLifescore.create(
        {
          parentId,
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
          ...(parentId ? { parentId } : {})
        }
      );

      if (errors?.length) {
        throw errors;
      }

      return data;
    },
    onError,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [lifescoreHistoryQueryKeyPrefix]
      });
      createGrowthCoinTransaction({
        shouldNotAddCoinsCallback,
        coinsAdded: 1,
        source: GrowthCoinTransactionSource.LIFESCORE,
        sourceEvent:
          GrowthCoinTransactionSourceEvent.DAILY_LIFESCORE_ASSESSMENT_COMPLETED,
        analyticsElementId: 'lifescore-button-group'
      });
    }
  });
};

export const useCreateMonthlyLifescoreMutation = (parentId?: string | null) => {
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

      const { data, errors } =
        await graphqlClient.models.MonthlyLifescore.create({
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
          averageScorePercentage,
          createdAt: new Date().toISOString(),
          ...(parentId ? { parentId } : {})
        });

      if (errors?.length) {
        throw errors;
      }

      return data;
    },
    onError,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [lifescoreHistoryQueryKeyPrefix]
      });
      createGrowthCoinTransaction({
        shouldNotAddCoinsCallback,
        coinsAdded: 1,
        source: GrowthCoinTransactionSource.LIFESCORE,
        sourceEvent:
          GrowthCoinTransactionSourceEvent.WHOLE_LIFE_LIFESCORE_ASSESSMENT_COMPLETED,
        analyticsElementId: 'lifescore-button-group'
      });
    }
  });
};
