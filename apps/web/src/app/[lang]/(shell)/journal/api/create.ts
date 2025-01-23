'use client';

import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent
} from '@/__generated__/API';
import {
  ShouldNotAddCoinsCallback,
  useCreateGrowthCoinTransactionMutation
} from '@/api/growth-coin-transactions/create';
import type { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useLingui } from '@lingui/react';
import {
  QueryClient,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import dayjs from 'dayjs';
import { produce } from 'immer';
import set from 'lodash-es/set';
import { v4 } from 'uuid';
import { JournalItem, JournalsInfiniteData } from '../types';
import { ListJournalQueryKey, listJournalsQueryKey } from './query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

const addJournalToQueryData = (
  queryClient: QueryClient,
  previousJournals: [ListJournalQueryKey, JournalsInfiniteData | undefined][],
  newJournal: JournalItem
) => {
  previousJournals.forEach(([queryKey, previousJournalData]) => {
    const [, , filters] = queryKey;
    if (
      previousJournalData &&
      // Do not add to search query
      !filters?.query &&
      // Do not add to any other journal type
      (!filters?.journalType ||
        filters?.journalType === newJournal.journalType) &&
      // Do not add to any other entry with given parent
      (!filters?.parentId || filters?.parentId === newJournal.parentId)
    ) {
      queryClient.setQueryData<JournalsInfiniteData>(queryKey, () => {
        return produce(
          (previousJournalData ?? {}) as JournalsInfiniteData,
          (draft) => {
            const existingJournals = draft?.pages?.[0]?.data ?? [];
            set(draft, 'pages.0.data', existingJournals);
            draft.pages[0].data = [newJournal, ...existingJournals];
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

export type CreateJournalInput = Schema['Journal']['createType'];

export type CreateJournalOptions = {
  onSuccess?(): void;
};

export function useCreateJournal(options: CreateJournalOptions = {}) {
  const queryClient = useQueryClient();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const graphqlClient = useGraphqlClient();
  const queryKey = listJournalsQueryKey(userId ?? '').slice(0, -1);
  const { i18n } = useLingui();
  const { mutate: createGrowthCoinTransaction } =
    useCreateGrowthCoinTransactionMutation();

  return useMutation({
    async mutationFn(input: CreateJournalInput) {
      const response = await graphqlClient.models.Journal.create(input);
      throwGraphqlError(response.errors);
      return response.data;
    },
    onMutate: (input) => {
      const previousJournals = queryClient.getQueriesData<JournalsInfiniteData>(
        { queryKey }
      ) as [ListJournalQueryKey, JournalsInfiniteData | undefined][];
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
      options.onSuccess?.();
    }
  });
}
