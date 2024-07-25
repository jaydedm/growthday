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
