import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChallengeProgress } from '@/api/challenges/types';
import { produce } from 'immer';
import dayjs from 'dayjs';
import { getChallengeProgressQueryKey } from './query-options';
import { pick } from 'lodash-es';
import { useCreateGrowthCoinTransactionMutation } from '@/api/growth-coin-transactions/create';
import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent
} from '@/__generated__/API';

export type ChallengeTaskMutationVariables = {
  progress: ChallengeProgress;
  dayId: string;
  taskId: string;
};

const markAsCompleted = (
  draft: ChallengeProgress,
  dayId: string,
  taskId: string
) => {
  const now = dayjs().toISOString();
  const day = draft.children?.find((d) => d?.entityId === dayId);
  if (day) {
    const task = day.children?.find((t) => t?.entityId === taskId);
    if (task) {
      task.completeTime = now;

      // Check if all tasks in the day are completed
      const allTasksCompleted = day.children?.every((t) => t?.completeTime);
      if (allTasksCompleted) {
        day.completeTime = now;
        // Only award a coin if one hasn't been awarded for this day yet
        if (!day.coinsEarned || day.coinsEarned === 0) {
          day.coinsEarned = 1;
          draft.coinsEarned = (draft.coinsEarned || 0) + 1;
        }
      }
    }
  }

  // Check if all days are completed
  const allDaysCompleted = draft.children?.every((d) => d?.completeTime);
  if (allDaysCompleted) {
    draft.completeTime = now;
  }
};

const markAsUncompleted = (
  draft: ChallengeProgress,
  dayId: string,
  taskId: string
) => {
  const day = draft.children?.find((d) => d?.entityId === dayId);
  if (day) {
    const task = day.children?.find((t) => t?.entityId === taskId);
    if (task) {
      task.completeTime = null;

      // If the day was completed, mark it as uncompleted
      if (day.completeTime) {
        day.completeTime = null;
      }
    }
  }
};

export function useCompleteChallengeTask() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();

  return useMutation({
    mutationFn: async ({
      progress,
      dayId,
      taskId
    }: ChallengeTaskMutationVariables) => {
      const originalCoins = progress.coinsEarned || 0;
      const updatedProgress = produce(progress, (draft) => {
        markAsCompleted(draft, dayId, taskId);
      });

      const response = await graphql.models.ChallengeProgress.update(
        pick(updatedProgress, 'id', 'children', 'completeTime', 'coinsEarned')
      );

      if ('errors' in response && response.errors?.length) {
        throw response.errors;
      }

      const coinsDelta = (updatedProgress.coinsEarned || 0) - originalCoins;
      return { ...response.data, coinsDelta };
    },
    onMutate: async ({ progress, dayId, taskId }) => {
      const queryKey = getChallengeProgressQueryKey(userId ?? '', progress.id);
      await queryClient.cancelQueries({ queryKey });

      const previousProgress =
        queryClient.getQueryData<ChallengeProgress>(queryKey);

      queryClient.setQueryData<ChallengeProgress | undefined>(
        queryKey,
        (old) => {
          if (!old) return old;

          return produce(old, (draft) => {
            markAsCompleted(draft, dayId, taskId);
          });
        }
      );

      return { previousProgress };
    },
    onError: (_, variables, context) => {
      const queryKey = getChallengeProgressQueryKey(
        userId ?? '',
        variables.progress.id
      );
      queryClient.setQueryData(queryKey, context?.previousProgress);
    },
    onSuccess: (data, variables) => {
      const queryKey = getChallengeProgressQueryKey(
        userId ?? '',
        variables.progress.id
      );
      queryClient.setQueryData<ChallengeProgress>(
        queryKey,
        data as ChallengeProgress
      );

      if (data.coinsDelta > 0) {
        createGrowthCoinTransaction({
          shouldNotAddCoinsCallback: () => false,
          coinsAdded: data.coinsDelta,
          source: GrowthCoinTransactionSource.CHALLENGE,
          sourceEvent:
            GrowthCoinTransactionSourceEvent.CHALLENGE_TASK_COMPLETED,
          analyticsElementId: 'challenge-task-complete'
        });
      }
    }
  });
}

export function useUncompleteChallengeTask() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();

  return useMutation({
    mutationFn: async ({
      progress,
      dayId,
      taskId
    }: ChallengeTaskMutationVariables) => {
      const updatedProgress = produce(progress, (draft) => {
        markAsUncompleted(draft, dayId, taskId);
      });

      const response = await graphql.models.ChallengeProgress.update(
        pick(updatedProgress, 'id', 'children', 'completeTime')
      );

      if ('errors' in response && response.errors?.length) {
        throw response.errors;
      }

      return response.data;
    },
    onMutate: async ({ progress, dayId, taskId }) => {
      const queryKey = getChallengeProgressQueryKey(userId ?? '', progress.id);
      await queryClient.cancelQueries({ queryKey });

      const previousProgress =
        queryClient.getQueryData<ChallengeProgress>(queryKey);

      queryClient.setQueryData<ChallengeProgress | undefined>(
        queryKey,
        (old) => {
          if (!old) return old;

          return produce(old, (draft) => {
            markAsUncompleted(draft, dayId, taskId);
          });
        }
      );

      return { previousProgress };
    },
    onError: (_, variables, context) => {
      const queryKey = getChallengeProgressQueryKey(
        userId ?? '',
        variables.progress.id
      );
      queryClient.setQueryData(queryKey, context?.previousProgress);
    },
    onSuccess: (data, variables) => {
      const queryKey = getChallengeProgressQueryKey(
        userId ?? '',
        variables.progress.id
      );
      queryClient.setQueryData<ChallengeProgress>(
        queryKey,
        data as ChallengeProgress
      );
    }
  });
}
