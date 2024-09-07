'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import { lifescoresStore } from '@/stores/lifescore-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LifescoreType } from '../assessments/constants/labels';
import { lifescoreHistoryQueryKeyPrefix } from './constants';

export const useDeleteLifescore = (lifescoreType: LifescoreType) => {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  const onError = () =>
    snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));

  return useMutation({
    mutationFn: async (data: { id: string }) => {
      lifescoresStore.set.lifescoreDataIsChanging(true);

      if (lifescoreType === 'daily') {
        await graphqlClient.models.DailyLifescore.delete({ id: data.id });
      } else {
        await graphqlClient.models.MonthlyLifescore.delete({ id: data.id });
      }
    },
    onError,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [lifescoreHistoryQueryKeyPrefix]
      });
    },
    onSettled: () => {
      lifescoresStore.set.lifescoreDataIsChanging(false);
    }
  });
};
