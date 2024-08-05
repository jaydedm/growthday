'use client';

import compact from 'lodash-es/compact';
import { authStore } from '@/stores/auth-store';
import { noteStore } from '@/stores/note-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { searchNotesQueryKey, searchNotesQueryVariables } from './query-options';

export function useSearchNotesQueryKey() {
  const queryKey = searchNotesQueryKey();
  return queryKey;
}

/**
 * A hook that returns a react query useInfiniteQuery hook for searching notes using opensearch.
 */
export function useSearchNotes() {
  const entityType = noteStore.use.filter();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = useSearchNotesQueryKey();
  const searchQueryVariables = searchNotesQueryVariables();

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data: notes, errors } = await graphqlClient.queries.searchNotes({
        ...searchQueryVariables,
        entityType: entityType as any,
        from: pageParam
      });

      if (errors?.length) {
        throw errors;
      }

      return {
        notes,
        pageParam: pageParam + searchQueryVariables.size
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.notes)),

    getNextPageParam: (lastPage) =>
      (lastPage.notes ?? []).length === searchQueryVariables.size
        ? lastPage.pageParam
        : undefined,
    enabled: isSignedIn
  });
}
