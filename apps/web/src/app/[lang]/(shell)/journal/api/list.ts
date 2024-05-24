'use client';

import { JournalItem } from './types';
import compact from 'lodash-es/compact';
import {
  listJournalsVariables,
  ListJournalsFilterInput,
  listJournalsQueryKey,
} from './query-options';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useListJournals(filterInput: ListJournalsFilterInput = {}) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = listJournalsQueryKey(filterInput);
  const listOptions = listJournalsVariables(filterInput);

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data: journals, errors } =
        await graphqlClient.queries.searchJournals({
          ...listOptions,
          from: pageParam,
        });

      if (errors?.length) {
        throw errors;
      }

      return {
        journals: compact(journals) as JournalItem[],
        pageParam: pageParam + listOptions.size,
      };
    },
    select: (infiniteData) =>
      infiniteData.pages.flatMap((page) => page.journals),

    getNextPageParam: (lastPage) =>
      (lastPage.journals ?? []).length === listOptions.size
        ? lastPage.pageParam
        : undefined,
    enabled: isSignedIn,
  });
}
