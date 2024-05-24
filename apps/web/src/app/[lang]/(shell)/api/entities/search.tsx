'use client';

import compact from 'lodash-es/compact';
import {
  searchEntitiesVariables,
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
} from './query-options';

import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useSearchEntities(filterInput: SearchEntitiesFilterInput = {}) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data: entities, errors } =
        await graphqlClient.queries.searchEntities({
          ...listOptions,
          from: pageParam,
        });

      if (errors?.length) {
        throw errors;
      }

      return {
        entities,
        pageParam: pageParam + listOptions.size,
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.entities)),

    getNextPageParam: (lastPage) =>
      (lastPage.entities ?? []).length === listOptions.size
        ? lastPage.pageParam
        : undefined,
    enabled: isSignedIn,
  });
}
