'use client';

import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { JournalItem, JournalsInfiniteData } from './types';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { SearchJournalQueryKey, searchJournalsQueryKey } from './query-options';
import {
  QueryClient,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';

const updateJournalInQueryData = (
  queryClient: QueryClient,
  previousJournals: [SearchJournalQueryKey, JournalsInfiniteData | undefined][],
  updatedJournal: JournalItem
) => {
  previousJournals.forEach(([queryKey, previousJournalData]) => {
    if (previousJournalData) {
      queryClient.setQueryData<JournalsInfiniteData>(queryKey, () => {
        return produce(
          (previousJournalData ?? {}) as JournalsInfiniteData,
          (draft) => {
            draft?.pages?.forEach((page) => {
              page.journals?.forEach((journal) => {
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
  const queryKey = searchJournalsQueryKey().slice(0, -1);
  const { i18n } = useLingui();

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Journal.update>[0]
    ) {
      const response = await graphqlClient.models.Journal.update(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousJournals = queryClient.getQueriesData<JournalsInfiniteData>(
        { queryKey }
      ) as [SearchJournalQueryKey, JournalsInfiniteData | undefined][];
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
