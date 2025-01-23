'use client';

import compact from 'lodash-es/compact';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables
} from './query-options';
import { SearchEntityItem } from './types';

import { useGraphqlClient } from '@/libs/amplify/client';
import {
  InfiniteData,
  useInfiniteQuery,
  useQueryClient
} from '@tanstack/react-query';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useSearchEntities(filterInput: SearchEntitiesFilterInput) {
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      const existingData = queryClient.getQueryData<
        InfiniteData<
          {
            entities: SearchEntityItem[];
            pageParam: number;
            total: number;
            suggest: string | null;
          },
          number
        >
      >(queryKey);

      let suggest = existingData?.pages?.[0]?.suggest;
      let { data, errors } = await graphqlClient.queries.searchEntities({
        ...listOptions,
        query: suggest || listOptions.query,
        pageStart: pageParam
      });

      if (data?.suggest && data?.hits?.length === 0) {
        suggest = data?.suggest;
        const updatedResults = await graphqlClient.queries.searchEntities({
          ...listOptions,
          query: suggest,
          pageStart: pageParam
        });
        data = updatedResults.data;
        errors = updatedResults.errors;
      }

      throwGraphqlError(errors);

      return {
        entities: compact(
          data?.hits?.map((hit) => hit?._source)
        ) as SearchEntityItem[],
        pageParam: pageParam + listOptions.pageSize,
        total: data?.total ?? 0,
        suggest
      };
    },
    select: (infiniteData) => ({
      entities: infiniteData.pages.flatMap((page) => page.entities),
      total: infiniteData.pages?.[0]?.total ?? 0,
      suggest: infiniteData.pages?.[0]?.suggest
    }),

    getNextPageParam: (lastPage) =>
      lastPage.total > lastPage.pageParam ? lastPage.pageParam : undefined
  });
}
