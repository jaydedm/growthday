'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { useLingui } from '@lingui/react';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getChecklistQueryKey,
  listDailyRecurringChecklistItemsQueryKey
} from './query-keys';
import { checklistStore } from '@/stores/checklist-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { updateChecklist } from './update-checklist';
import {
  ChecklistItem,
  CombinedChecklistItem,
  PopulatedChecklist
} from './types';
import { ItemFrequency } from '@/__generated__/API';

export function useUpdateChecklist() {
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
      creates,
      updates
    }: {
      input: PopulatedChecklist;
      creates: CombinedChecklistItem[];
      updates: CombinedChecklistItem[];
    }) => {
      const updatedChecklist = await updateChecklist(
        graphqlClient,
        input,
        creates,
        updates
      );
      return updatedChecklist;
    },
    onMutate: (variables) => {
      const previousChecklistData =
        queryClient.getQueriesData<PopulatedChecklist>({ queryKey });
      for (const [queryKey, previousData] of previousChecklistData) {
        queryClient.setQueryData(queryKey, variables.input);
      }

      const previousDailyChecklistItemData = queryClient.getQueriesData<
        ChecklistItem[]
      >({ queryKey: listDailyRecurringChecklistItemsQueryKey(userId ?? '') });

      // update the cache
      for (const [queryKey, previousData] of previousDailyChecklistItemData) {
        if (previousData) {
          let updatedCache: ChecklistItem[] = [];
          // update the existing recurring items in the cache
          for (const cachedChecklistItem of previousData) {
            const matchingInputChecklistItem = variables.input.items.find(
              (checklistItem) => {
                return checklistItem.id === cachedChecklistItem.id;
              }
            );
            if (matchingInputChecklistItem) {
              const transformedInput = {
                ...matchingInputChecklistItem,
                completed: undefined,
                deleted: undefined
              };
              if (transformedInput.frequency === ItemFrequency.DAILY) {
                updatedCache.push(transformedInput);
              }
            } else {
              updatedCache.push(cachedChecklistItem);
            }
          }
          // add new recurring items to the cache
          for (const checklistItem of variables.input.items) {
            const existingItem = previousData.find(
              (item) => item.id === checklistItem.id
            );
            if (
              checklistItem.frequency === ItemFrequency.DAILY &&
              !existingItem
            ) {
              // const transformedInput = {...checklistItem, completed: undefined, deleted: undefined};
              const transformedInput = {
                id: checklistItem.id,
                date: checklistItem.date,
                endDate: checklistItem.endDate,
                title: checklistItem.title,
                frequency: checklistItem.frequency,
                weekday: checklistItem.weekday,
                owner: checklistItem.owner
              };
              updatedCache.push(transformedInput);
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
    onError: (error, input, context) => {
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
      console.error('useUpdateChecklist.onError: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.update',
          message: 'Error updating Checklist. Please try again later!'
        })
      );
    }
  });
}
