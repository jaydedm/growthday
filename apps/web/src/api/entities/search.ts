'use client';

import { SearchEntityItem } from './types';
import compact from 'lodash-es/compact';
import {
  searchEntitiesVariables,
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
} from './query-options';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useSearchEntities(filterInput: SearchEntitiesFilterInput) {
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const { data, errors } = await graphqlClient.queries.searchEntities({
        ...listOptions,
        pageStart: pageParam,
      });

      if (errors?.length) {
        throw errors;
      }

      return {
        entities: compact(
          data?.hits?.map((hit) => hit?._source)
        ) as SearchEntityItem[],
        pageParam: pageParam + listOptions.pageSize,
        total: data?.total ?? 0,
        suggest: data?.suggest,
      };
    },
    select: (infiniteData) => ({
      entities: infiniteData.pages.flatMap((page) => page.entities),
      total: infiniteData.pages?.[0]?.total ?? 0,
      suggest: infiniteData.pages?.[0]?.suggest,
    }),

    getNextPageParam: (lastPage) =>
      lastPage.total > lastPage.pageParam ? lastPage.pageParam : undefined,
  });
}
