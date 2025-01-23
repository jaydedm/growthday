'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { JournalsInfiniteData } from '../types';
import { produce } from 'immer';
import { useGraphqlClient } from '@/libs/amplify/client';
import { listJournalsQueryKey } from './query-options';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useDeleteJournal() {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const { i18n } = useLingui();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const queryKey = listJournalsQueryKey(userId ?? '').slice(0, -1);

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Journal.delete>[0]
    ) {
      const response = await graphqlClient.models.Journal.delete(input);
      throwGraphqlError(response.errors);
      return response.data;
    },
    onMutate: (input) => {
      const previousJournals = queryClient.getQueriesData<JournalsInfiniteData>(
        { queryKey }
      );

      previousJournals.forEach(([queryKey, journalData]) => {
        if (journalData) {
          queryClient.setQueryData<JournalsInfiniteData>(queryKey, () =>
            produce(journalData, (draft) => {
              draft?.pages.forEach((page) => {
                if (page.data) {
                  page.data = page.data.filter(
                    (journal) => journal?.id !== input.id
                  );
                }
              });
            })
          );
        }
      });

      return { previousJournals };
    },
    onError: (error, deletedJournal, context) => {
      console.error('Error deleting journal: ', error, deletedJournal);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'journal.errors.delete',
          message: 'Error deleting journal. Please try again later!'
        })
      );
      context?.previousJournals.forEach(([queryKey, journalData]) => {
        if (journalData) {
          queryClient.setQueryData(queryKey, journalData);
        }
      });
    },
    onSuccess: () => {
      snackbarStore.set.create(
        'success',
        i18n.t({
          id: 'journal.success.delete',
          message: 'Journal deleted successfully!'
        })
      );
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none'
      });
    }
  });
}
