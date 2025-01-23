'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { JournalItem, JournalsInfiniteData } from '../types';
import { useGraphqlClient } from '@/libs/amplify/client';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { ListJournalQueryKey, listJournalsQueryKey } from './query-options';
import {
  QueryClient,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

const updateJournalInQueryData = (
  queryClient: QueryClient,
  previousJournals: [ListJournalQueryKey, JournalsInfiniteData | undefined][],
  updatedJournal: JournalItem
) => {
  previousJournals.forEach(([queryKey, previousJournalData]) => {
    if (previousJournalData) {
      queryClient.setQueryData<JournalsInfiniteData>(queryKey, () => {
        return produce(
          (previousJournalData ?? {}) as JournalsInfiniteData,
          (draft) => {
            draft?.pages?.forEach((page) => {
              page.data?.forEach((journal) => {
                if (
                  journal &&
                  updatedJournal &&
                  journal.id === updatedJournal.id
                ) {
                  assign(journal, updatedJournal);
                }
              });
            });
          }
        );
      });
    }
  });
};

export function useUpdateJournal() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const queryKey = listJournalsQueryKey(userId ?? '').slice(0, -1);
  const { i18n } = useLingui();

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Journal.update>[0]
    ) {
      const response = await graphqlClient.models.Journal.update(input);
      throwGraphqlError(response.errors);
      return response.data;
    },
    onMutate: (input) => {
      const previousJournals = queryClient.getQueriesData<JournalsInfiniteData>(
        { queryKey }
      ) as [ListJournalQueryKey, JournalsInfiniteData | undefined][];
      updateJournalInQueryData(
        queryClient,
        previousJournals,
        input as JournalItem
      );
      return { previousJournals };
    },
    onError: (error, updatedJournal, context) => {
      console.error('Error updating journal: ', error, updatedJournal);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'journal.errors.update',
          message: 'Error updating journal. Please try again later!'
        })
      );
      context?.previousJournals.forEach(([queryKey, journalData]) => {
        if (journalData) {
          queryClient.setQueryData(queryKey, journalData);
        }
      });
    },
    onSuccess: (updatedJournal, _, context) => {
      if (!updatedJournal) return;
      snackbarStore.set.create(
        'success',
        i18n.t({
          id: 'journal.success.update',
          message: 'Journal updated successfully!'
        })
      );
      updateJournalInQueryData(
        queryClient,
        context.previousJournals,
        updatedJournal as JournalItem
      );
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none'
      });
    }
  });
}
