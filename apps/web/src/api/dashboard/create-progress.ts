import type { Schema } from '@/schema';
import { useGetDashboardCard } from './get';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardProgress, DashboardProgressItem } from './types';
import { produce } from 'immer';
import { getDashboardProgressQueryKey } from './query-options';
import { markAsCompleted } from './utils';

export function useCreateDashboardProgress(date: string) {
  const { data: dashboardCard } = useGetDashboardCard(date);
  const userId = authStore.useTracked.userId();
  const queryKey = getDashboardProgressQueryKey(date);
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const children: DashboardProgressItem[] =
        dashboardCard?.children.map((item) => ({
          completeTime: null,
          parentId: item.id
        })) ?? [];

      const createProgress: Schema['DashboardProgress']['createType'] = {
        date,
        owner: userId ?? '',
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
    onSuccess: (data) => {
      queryClient.setQueryData<DashboardProgress>(
        queryKey,
        data as DashboardProgress
      );
    }
  });
}
