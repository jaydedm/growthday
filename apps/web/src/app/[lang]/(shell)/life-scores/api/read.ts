'use client';
import type { Client } from 'aws-amplify/data';
import type { Schema } from '@/schema';
import { useQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';

const getDailyLifescoreData = async (graphqlClient: Client<Schema>) => {
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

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
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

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
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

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

  console.log(`AVE SCORE - ${averageScore}`);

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
