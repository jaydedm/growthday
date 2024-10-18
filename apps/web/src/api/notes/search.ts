'use client';

import { EntityType } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { noteStore } from '@/stores/note-store';
import { useInfiniteQuery } from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import {
  searchNotesQueryKey,
  searchNotesQueryVariables
} from './query-options';

export function useSearchNotesQueryKey(
  query: string,
  filter: EntityType | undefined,
  pinned: boolean
) {
  const queryKey = searchNotesQueryKey(query, filter, pinned);
  return queryKey;
}

/**
 * A hook that returns a react query useInfiniteQuery hook for searching notes using opensearch.
 */
export function useSearchNotes() {
  const query = noteStore.use.query();
  const entityType = noteStore.use.filter();
  const isPinned = noteStore.use.pinned();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = useSearchNotesQueryKey(query, entityType, isPinned);
  const searchQueryVariables = searchNotesQueryVariables(
    query,
    entityType,
    isPinned
  );

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data: notes, errors } = await graphqlClient.queries.searchNotes({
        ...searchQueryVariables,
        entityType: entityType as any,
        from: pageParam,
      });

      if (errors?.length) {
        throw errors;
      }

      return {
        notes,
        pageParam: pageParam + (searchQueryVariables?.size || 0)
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.notes)),

    getNextPageParam: (lastPage) => lastPage.pageParam,
    enabled: isSignedIn
  });
}
