'use client';

import { useLingui } from '@lingui/react';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getChecklistQueryKey } from './query-keys';
import { useAuthStore } from '@/stores/auth-store-provider';
import { checklistStore } from '@/stores/checklist-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { deleteChecklist } from './delete-checklist';
import { ChecklistItem, PopulatedChecklist } from './types';

export function useDeleteChecklist() {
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
      checklistItems
    }: {
      input: PopulatedChecklist;
      checklistItems: ChecklistItem[];
    }) => {
      const deletedChecklist = await deleteChecklist(
        graphqlClient,
        userId || '',
        input,
        checklistItems
      );
      return deletedChecklist;
    },
    onMutate: ({ input }) => {
      const previousChecklistData =
        queryClient.getQueriesData<PopulatedChecklist>({ queryKey });
      for (const [queryKey, _] of previousChecklistData) {
        queryClient.setQueryData(queryKey, () => null);
      }
      return {
        previousChecklistData
      };
    },
    onError: (error, { input }, context) => {
      for (const [queryKey, previousData] of context?.previousChecklistData ||
        []) {
        if (previousData) {
          queryClient.setQueryData(queryKey, previousData);
        }
      }
      console.error('useDeleteChecklist.onError: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.delete',
          message: 'Error deleting Checklist. Please try again later!'
        })
      );
    }
  });
}
