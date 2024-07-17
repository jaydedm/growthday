'use client';
import type { Client } from 'aws-amplify/data';
import type { Schema } from '@/schema';
import { useQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import { LifescoreType, Lifescores } from '../assessments/constants/labels';
import dayjs from 'dayjs';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';

const getDailyLifescoreData = async (graphqlClient: Client<Schema>) => {
  const thirtyDaysAgo = dayjs()
    .startOf('day')
    .subtract(30, 'day')
    .toISOString();

  const res = await graphqlClient.models.DailyLifescore.list({
    limit: 10000,
    filter: {
      createdAt: { ge: new Date(thirtyDaysAgo).toISOString() }
    },
    selectionSet: ['averageScorePercentage']
  });

  return res.data;
};

const getMonthlyLifescoreData = async (graphqlClient: Client<Schema>) => {
  const thirtyDaysAgo = dayjs()
    .startOf('day')
    .subtract(30, 'day')
    .toISOString();

  const res = await graphqlClient.models.MonthlyLifescore.list({
    limit: 10000,
    filter: {
      createdAt: { ge: new Date(thirtyDaysAgo).toISOString() }
    },
    selectionSet: ['averageScorePercentage']
  });

  return res.data;
};

const getScoreData = async (
  graphqlClient: Client<Schema>,
  model: 'DailyLifescore' | 'MonthlyLifescore',
  onError: (e: Error) => void
) => {
  try {
    let data: Array<{ averageScorePercentage: number }> = [];

    if (model === 'DailyLifescore') {
      data = await getDailyLifescoreData(graphqlClient);
    } else {
      data = await getMonthlyLifescoreData(graphqlClient);
    }

    const MAX_SCORE = data.length * 100;
    const averageScore = Math.ceil(
      (data.reduce((acc, score) => acc + score.averageScorePercentage, 0) /
        MAX_SCORE) *
        100
    );

    return { averageScore, scoreAmount: data.length };
  } catch (e) {
    onError(e as Error);
  }

  return {};
};

export const dailyLifescoreQueryKey = ['daily-lifescores'];

export const useDailyScoreData = () => {
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  const onError = () =>
    snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));

  return useQuery({
    queryKey: dailyLifescoreQueryKey,
    queryFn: async () => getScoreData(graphqlClient, 'DailyLifescore', onError)
  });
};

export const monthlyLifescoresQueryKey = ['monthly-lifescores'];

export const useMonthlyScoreData = () => {
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  const onError = () =>
    snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));

  return useQuery({
    queryKey: monthlyLifescoresQueryKey,
    queryFn: () => getScoreData(graphqlClient, 'MonthlyLifescore', onError)
  });
};

export const lifescoreHistoryQueryKeyPrefix = 'lifescore-history';
export const getLifescoreHistoryQueryKey = (
  lifescoreType: LifescoreType,
  dayRangeFilter: number
) => [lifescoreHistoryQueryKeyPrefix, lifescoreType, dayRangeFilter];

export const useLifescoreHistory = (
  lifescoreType: LifescoreType,
  dayRangeFilter: number
) => {
  const graphqlClient = useGraphqlClient();
  const userId = authStore.get.user()?.sub;
  const { i18n } = useLingui();

  return useQuery({
    queryKey: getLifescoreHistoryQueryKey(lifescoreType, dayRangeFilter),
    queryFn: async () => {
      const fromDate = dayjs()
        .startOf('day')
        .subtract(dayRangeFilter, 'day')
        .toISOString();

      const args = {
        owner: `${userId}::${userId}`,
        createdAt: { ge: fromDate }
      };
      const opts = {
        limit: 1000,
        sortDirection: 'ASC' as 'ASC' | 'DESC',
        nextToken: null
      };

      const getLifescores =
        lifescoreType === 'daily'
          ? graphqlClient.models.DailyLifescore
              .listDailyLifescoreByOwnerAndCreatedAt
          : graphqlClient.models.MonthlyLifescore
              .listMonthlyLifescoreByOwnerAndCreatedAt;

      let data: Lifescores = [];
      let nextToken: string | undefined | null;

      // Grab all data at once for displaying on graph.
      // Activity cards will be paginated on client.
      try {
        do {
          const res = await (getLifescores as any)(args, {
            ...opts,
            nextToken
          });
          data = [...data, ...(res.data as Lifescores)];
          nextToken = res.nextToken;
        } while (nextToken);
      } catch (e) {
        snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
      }

      data.map((lifescore, index, lifescores) => {
        // Store a reference to previous lifescore to compute
        // percent increase/decrease relative to previous lifescore
        if (index !== 0) {
          lifescore.previousLifescore = lifescores[index - 1];
        }

        return lifescore;
      });

      return data;
    }
  });
};
