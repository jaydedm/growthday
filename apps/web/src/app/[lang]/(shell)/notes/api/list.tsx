'use client';

import compact from 'lodash-es/compact';
import {
  listNotesVariables,
  ListNotesFilterInput,
  listNotesQueryKey,
} from './query-options';

import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useListNotes(filterInput: ListNotesFilterInput = {}) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = listNotesQueryKey(filterInput);
  const listOptions = listNotesVariables(filterInput);

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data: notes, errors } =
        await graphqlClient.queries.searchNotes({
          ...listOptions,
          entityType: filterInput.entityType as any, // TODO: Fix Type Error: Type 'EntityType | undefined' is not assignable to type 'Nullable<string>[] | null | undefined'
          from: pageParam,
        });

      if (errors?.length) {
        throw errors;
      }

      return {
        notes,
        pageParam: pageParam + listOptions.size,
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.notes)),

    getNextPageParam: (lastPage) =>
      (lastPage.notes ?? []).length === listOptions.size
        ? lastPage.pageParam
        : undefined,
    enabled: isSignedIn,
  });
}
