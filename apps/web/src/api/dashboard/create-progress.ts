import { useCreateGrowthCoinTransactionMutation } from '@/api/growth-coin-transactions/create';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { getDashboardProgressQueryKey } from './query-options';
import {
  DashboardCardItem,
  DashboardProgress,
  DashboardProgressItem
} from './types';
import { grantCoinsOnCompletion, markAsCompleted } from './utils';

export function useCreateDashboardProgress(
  owner: string,
  date: string,
  cards?: DashboardCardItem[]
) {
  const queryKey = getDashboardProgressQueryKey(date);
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const children: DashboardProgressItem[] =
        cards?.map((item) => ({
          completeTime: null,
          parentId: item.id
        })) ?? [];

      const createProgress: Schema['DashboardProgress']['createType'] = {
        date,
        owner,
        completeTime: null,
        children
      };

      const updatedProgress = produce(
        createProgress as DashboardProgress,
        (draft) => {
          markAsCompleted(draft, itemId);
        }
      );

      const { data, errors } =
        await graphqlClient.models.DashboardProgress.create(updatedProgress);

      if (errors?.length) {
        throw errors;
      }

      return data as DashboardProgress;
    },
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey });

      const previousProgress =
        queryClient.getQueryData<DashboardProgress>(queryKey);

      queryClient.setQueryData<DashboardProgress | undefined>(
        queryKey,
        (old) => {
          if (!old) return old;

          return produce(old, (draft) => {
            markAsCompleted(draft, itemId);
          });
        }
      );

      return { previousProgress };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previousProgress);
    },
    onSuccess: (data, variables, context) => {
      grantCoinsOnCompletion(
        createGrowthCoinTransaction,
        variables,
        data,
        context?.previousProgress
      );
      queryClient.setQueryData<DashboardProgress>(
        queryKey,
        data as DashboardProgress
      );
    }
  });
}
