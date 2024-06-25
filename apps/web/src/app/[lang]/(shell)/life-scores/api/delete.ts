'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LifescoreType } from '../assessments/constants/labels';
import { lifescoresStore } from '@/stores/lifescore-store';
import { lifescoreHistoryQueryKeyPrefix } from './read';

export const useDeleteLifescore = (lifescoreType: LifescoreType) => {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();

  return useMutation({
    mutationFn: async (data: { id: string }) => {
      lifescoresStore.set.lifescoreDataIsChanging(true);

      if (lifescoreType === 'daily') {
        await graphqlClient.models.DailyLifescore.delete({ id: data.id });
      } else {
        await graphqlClient.models.MonthlyLifescore.delete({ id: data.id });
      }
    },
    onError: (err) => {
      console.error(err);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [lifescoreHistoryQueryKeyPrefix],
      });
    },
    onSettled: () => {
      lifescoresStore.set.lifescoreDataIsChanging(false);
    },
  });
};
