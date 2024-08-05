'use client';

import compact from 'lodash-es/compact';
import { QueryKey } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';

import { authStore } from '@/stores/auth-store';
import { searchStore } from '@/stores/search-store';
import { noteStore } from '@/stores/note-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';


export function useSearchNotesQueryKey() {
  const queryKey = searchNotesQueryKey();
  return queryKey;
}

export function useSearchNotes() {
  const entityType = noteStore.use.filter();
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = useSearchNotesQueryKey();
  const searchQueryVariables = searchNotesVariables();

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

export function searchNotesVariables() {
  const query = searchStore.get.query();
  const filter = noteStore.get.filter();
  return {
    size: 10,
    sortFields: ['createdAt'],
    sortDirections: ['DESC'],
    ...(query ? { query } : {}),
    ...(filter ? { entityType: filter } : {})
  };
}

export function searchNotesQueryKey() {
  return ['SearchNotes', searchNotesVariables()] as QueryKey;
}
