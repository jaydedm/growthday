'use client';

import { SearchEntitiesQuery } from '@/api/entities/search-query';
import { SearchEntityItem } from '@/api/entities/types';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import compact from 'lodash-es/compact';
import {
  searchEntitiesVariables,
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
} from './query-options';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useSearchEntities(filterInput: SearchEntitiesFilterInput = {}) {
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      // const { data: entities, errors } =
      //   await graphqlClient.queries.searchEntities({
      //     ...listOptions,
      //     from: pageParam,
      //   });
      // TODO: Switch back to searchEntities query when selectionSet with custom queries is available in aws sdk
      const { data, errors } = (await graphqlClient.graphql({
        query: SearchEntitiesQuery,
        variables: {
          ...listOptions,
          from: pageParam,
        },
      })) as GraphQLResult<{ searchEntities: SearchEntityItem[] }>;

      if (errors?.length) {
        throw errors;
      }

      return {
        entities: compact(data.searchEntities) as SearchEntityItem[],
        pageParam: pageParam + listOptions.size,
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.entities)),

    getNextPageParam: (lastPage) => {
      console.log('lastPage', lastPage);
      return (lastPage.entities ?? []).length === listOptions.size
        ? lastPage.pageParam
        : undefined;
    },
  });
}
