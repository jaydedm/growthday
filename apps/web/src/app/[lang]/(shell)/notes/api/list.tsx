'use client';

import compact from 'lodash-es/compact';
import {
  listNotesVariables,
  ListNotesFilterInput,
  listNotesQueryKey
} from './query-options';

import { authStore } from '@/stores/auth-store';
import { searchStore } from '@/stores/search-store';
import { noteStore } from '@/stores/note-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';


export function useSearchNotesQueryKey() {
  const query = searchStore.use.query();
  const entityType = noteStore.use.filter();
  const queryVariables = { query, entityType };
  const queryKey = listNotesQueryKey(queryVariables);
  return queryKey;
}

export function useSearchNotes() {
  const query = searchStore.use.query();
  const entityType = noteStore.use.filter();
  const queryVariables = { query, entityType };
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = useSearchNotesQueryKey();
  const listOptions = listNotesVariables(queryVariables);

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data: notes, errors } = await graphqlClient.queries.searchNotes({
        ...listOptions,
        entityType: entityType as any,
        from: pageParam
      });

      if (errors?.length) {
        throw errors;
      }

      return {
        notes,
        pageParam: pageParam + listOptions.size
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.notes)),

    getNextPageParam: (lastPage) =>
      (lastPage.notes ?? []).length === listOptions.size
        ? lastPage.pageParam
        : undefined,
    enabled: isSignedIn
  });
}
