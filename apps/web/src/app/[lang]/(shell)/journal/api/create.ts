'use client';

import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent,
  JournalType
} from '@/__generated__/API';
import {
  ShouldNotAddCoinsCallback,
  useCreateGrowthCoinTransactionMutation
} from '@/api/growth-coin-transactions/create';
import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useLingui } from '@lingui/react';
import {
  QueryClient,
  QueryKey,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import dayjs from 'dayjs';
import { produce } from 'immer';
import set from 'lodash-es/set';
import { v4 } from 'uuid';
import { JournalItem, JournalsInfiniteData } from './types';
import { SearchJournalQueryKey, searchJournalsQueryKey } from './query-options';

const addJournalToQueryData = (
  queryClient: QueryClient,
  previousJournals: [SearchJournalQueryKey, JournalsInfiniteData | undefined][],
  newJournal: JournalItem
) => {
  previousJournals.forEach(([queryKey, previousJournalData]) => {
    if (
      previousJournalData &&
      (!queryKey[1]?.journalType ||
        queryKey[1]?.journalType?.includes(
          newJournal.journalType as JournalType
        ))
    ) {
      queryClient.setQueryData<JournalsInfiniteData>(queryKey, () => {
        return produce(
          (previousJournalData ?? {}) as JournalsInfiniteData,
          (draft) => {
            const existingJournals = draft?.pages?.[0]?.journals ?? [];
            set(draft, 'pages.0.journals', existingJournals);
            draft.pages[0].journals = [newJournal, ...existingJournals];
          }
        );
      });
    }
  });
};

const shouldNotAddCoinsCallback: ShouldNotAddCoinsCallback = ({
  mostRecentTransactionBySourceEvent
}) => {
  if (!mostRecentTransactionBySourceEvent) return false;

  const mostRecentTransactionCreatedAt = dayjs(
    mostRecentTransactionBySourceEvent.createdAt
  );

  return dayjs().isSame(mostRecentTransactionCreatedAt, 'day');
};

export function useCreateJournal() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const queryKey = searchJournalsQueryKey().slice(0, -1);
  const { i18n } = useLingui();
  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Journal.create>[0]
    ) {
      const response = await graphqlClient.models.Journal.create(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousJournals = queryClient.getQueriesData<JournalsInfiniteData>(
        { queryKey }
      ) as [SearchJournalQueryKey, JournalsInfiniteData | undefined][];
      const newJournal = {
        ...input,
        id: v4()
      } as JournalItem;
      addJournalToQueryData(queryClient, previousJournals, newJournal);
      return { previousJournals };
    },
    onError: (error, newJournal, context) => {
      console.error('Error creating journal: ', error, newJournal);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'journal.errors.create',
          message: 'Error creating journal. Please try again later!'
        })
      );
      context?.previousJournals.forEach(([queryKey, journalData]) => {
        if (journalData) {
          queryClient.setQueryData(queryKey, journalData);
        }
      });
    },
    onSuccess: (newJournal, _, context) => {
      if (!newJournal) return;
      snackbarStore.set.create(
        'success',
        i18n.t({
          id: 'journal.success.create',
          message: 'Journal created successfully!'
        })
      );
      createGrowthCoinTransaction({
        shouldNotAddCoinsCallback,
        coinsAdded: 1,
        source: GrowthCoinTransactionSource.JOURNAL,
        sourceEvent: GrowthCoinTransactionSourceEvent.JOURNAL_CREATED,
        analyticsElementId: 'journal-create-button'
      });
      addJournalToQueryData(
        queryClient,
        context.previousJournals,
        newJournal as JournalItem
      );
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none'
      });
    }
  });
}
