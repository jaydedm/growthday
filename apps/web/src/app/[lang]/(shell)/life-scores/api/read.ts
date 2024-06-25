'use client';
import type { Client } from 'aws-amplify/data';
import type { Schema } from '@/schema';
import { useQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import { DailyLifescore, MonthlyLifescore, WeeklyLifescore } from '@/__generated__/API';
import { LifescoreType, Lifescores } from '../assessments/constants/labels';
import dayjs from 'dayjs';

const getDailyLifescoreData = async (graphqlClient: Client<Schema>) => {
  const thirtyDaysAgo = dayjs().startOf('day').subtract(30, 'day').toISOString();

  const res = await graphqlClient.models.DailyLifescore.list({
    limit: 10000,
    filter: {
      createdAt: { ge: new Date(thirtyDaysAgo).toISOString() },
    },
    selectionSet: ['averageScorePercentage'],
  });

  return res.data;
};

const getWeeklyLifescoreData = async (graphqlClient: Client<Schema>) => {
  const thirtyDaysAgo = dayjs().startOf('day').subtract(30, 'day').toISOString();

  const res = await graphqlClient.models.WeeklyLifescore.list({
    limit: 10000,
    filter: {
      createdAt: { ge: new Date(thirtyDaysAgo).toISOString() },
    },
    selectionSet: ['averageScorePercentage'],
  });

  return res.data;
};

const getMonthlyLifescoreData = async (graphqlClient: Client<Schema>) => {
  const thirtyDaysAgo = dayjs().startOf('day').subtract(30, 'day').toISOString();

  const res = await graphqlClient.models.MonthlyLifescore.list({
    limit: 10000,
    filter: {
      createdAt: { ge: new Date(thirtyDaysAgo).toISOString() },
    },
    selectionSet: ['averageScorePercentage'],
  });

  return res.data;
};

const getScoreData = async (
  graphqlClient: Client<Schema>,
  model: 'DailyLifescore' | 'WeeklyLifescore' | 'MonthlyLifescore'
) => {
  let data: Array<{ averageScorePercentage: number }> = [];

  if (model === 'DailyLifescore') {
    data = await getDailyLifescoreData(graphqlClient);
  } else if (model === 'WeeklyLifescore') {
    data = await getWeeklyLifescoreData(graphqlClient);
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
};

export const dailyLifescoreQueryKey = ['daily-lifescores'];

export const useDailyScoreData = () => {
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: dailyLifescoreQueryKey,
    queryFn: async () => getScoreData(graphqlClient, 'DailyLifescore'),
  });
};

export const weeklyLifescoreQueryKey = ['weekly-lifescores'];

export const useWeeklyScoreData = () => {
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: ['weekly-lifescores'],
    queryFn: () => getScoreData(graphqlClient, 'WeeklyLifescore'),
  });
};

export const monthlyLifescoresQueryKey = ['monthly-lifescores'];

export const useMonthlyScoreData = () => {
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: monthlyLifescoresQueryKey,
    queryFn: () => getScoreData(graphqlClient, 'MonthlyLifescore'),
  });
};

export const lifescoreHistoryQueryKeyPrefix = 'lifescore-history';
export const getLifescoreHistoryQueryKey = (lifescoreType: LifescoreType, dayRangeFilter: number) => (
  [lifescoreHistoryQueryKeyPrefix, lifescoreType, dayRangeFilter]
);

export const useLifescoreHistory = (lifescoreType: LifescoreType, dayRangeFilter: number) => {

  const graphqlClient = useGraphqlClient();
  const userId = authStore.get.user()?.sub;

  return useQuery({
    queryKey: getLifescoreHistoryQueryKey(lifescoreType, dayRangeFilter),
    queryFn: async () => {

      let data: Lifescores;
      const fromDate = dayjs().startOf('day').subtract(dayRangeFilter, 'day').toISOString();

      const args = {
        owner: `${userId}::${userId}`,
        createdAt: { ge: fromDate }
      };
      const opts = { sortDirection: 'ASC' as 'ASC' | 'DESC' };

      if (lifescoreType === "daily") {
        const res = await graphqlClient.models.DailyLifescore.listDailyLifescoreByOwnerAndCreatedAt(args, opts);
        data = res.data as Array<DailyLifescore>;
      }
      else if (lifescoreType === "weekly") {
        const res = await graphqlClient.models.WeeklyLifescore.listWeeklyLifescoreByOwnerAndCreatedAt(args, opts);
        data = res.data as Array<WeeklyLifescore>;
      }
      else {
        const res = await graphqlClient.models.MonthlyLifescore.listMonthlyLifescoreByOwnerAndCreatedAt(args, opts);
        data = res.data as Array<MonthlyLifescore>;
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
}

