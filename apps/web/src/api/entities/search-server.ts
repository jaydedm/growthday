'use server';

import { SearchEntityItem } from './types';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import compact from 'lodash-es/compact';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables
} from './query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export async function searchEntities(filterInput: SearchEntitiesFilterInput) {
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  await queryClient.prefetchInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      let { data, errors } = await graphqlClient.queries.searchEntities({
        ...listOptions,
        pageStart: pageParam
      });

      const suggest = data?.suggest;

      if (suggest) {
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
    }
  });
}
