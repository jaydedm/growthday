import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardProgress } from './types';
import { produce } from 'immer';
import { getDashboardProgressQueryKey } from './query-options';
import { markAsCompleted } from './utils';

export function useUpdateDashboardProgress(date: string) {
  const queryKey = getDashboardProgressQueryKey(date);
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: string) => {
      const previousProgress =
        queryClient.getQueryData<DashboardProgress>(queryKey);

      const updatedProgress = produce(previousProgress!, (draft) => {
        markAsCompleted(draft, itemId);
      });

      const { data, errors } =
        await graphqlClient.models.DashboardProgress.update(updatedProgress);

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
