'use client';

import { useLingui } from '@lingui/react';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store-provider';
import { checklistStore } from '@/stores/checklist-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { createChecklist } from './create-checklist';
import {
  CombinedChecklistItem,
  PopulatedChecklist,
  ChecklistItem
} from './types';
import {
  getChecklistQueryKey,
  listDailyRecurringChecklistItemsQueryKey
} from './query-keys';

export function useCreateChecklist() {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const selectedDate = checklistStore.use.selectedDate();
  const queryKey = getChecklistQueryKey(userId ?? '', selectedDate);
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async ({
      input,
      updates
    }: {
      input: PopulatedChecklist;
      updates: CombinedChecklistItem[];
    }) => {
      if (!userId) return null;
      const newChecklist = await createChecklist(graphqlClient, input, updates);
      return newChecklist;
    },
    onMutate: (variables) => {
      const previousChecklistData =
        queryClient.getQueriesData<PopulatedChecklist>({ queryKey });
      for (const [queryKey, _] of previousChecklistData) {
        queryClient.setQueryData(queryKey, variables.input);
      }
      const previousDailyChecklistItemData = queryClient.getQueriesData<
        ChecklistItem[]
      >({ queryKey: listDailyRecurringChecklistItemsQueryKey(userId ?? '') });

      // update the cache
      // if a recurring checklist item from a previous date is marked as having an end date,
      // all references to that checklist item require an update in the cache, else they appear on future dates pending refresh
      for (const [queryKey, previousData] of previousDailyChecklistItemData) {
        if (previousData) {
          let updatedCache: ChecklistItem[] = [];
          // update the existing recurring items in the cache
          for (const cachedChecklistItem of previousData) {
            const matchingChecklistItemUpdate = variables.updates.find(
              (item) => item.id === cachedChecklistItem.id
            );
            if (matchingChecklistItemUpdate) {
              const transformedInput = {
                ...matchingChecklistItemUpdate,
                completed: undefined,
                deleted: undefined,
                order: undefined
              };
              updatedCache.push(transformedInput);
            } else {
              updatedCache.push(cachedChecklistItem);
            }
          }
          queryClient.setQueryData(queryKey, updatedCache);
        }
      }
      return {
        previousChecklistData,
        previousDailyChecklistItemData
      };
    },
    onError: (error, { input }, context) => {
      for (const [queryKey, previousData] of context?.previousChecklistData ||
        []) {
        if (previousData) {
          queryClient.setQueryData(queryKey, previousData);
        }
      }
      for (const [
        queryKey,
        previousData
      ] of context?.previousDailyChecklistItemData || []) {
        if (previousData) {
          queryClient.setQueryData(queryKey, previousData);
        }
      }
      console.error('useCreateChecklist.onError: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.create',
          message: 'Error creating Checklist. Please try again later!'
        })
      );
    }
  });
}
