'use server';

import { SearchEntityItem } from './types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import compact from 'lodash-es/compact';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables,
} from './query-options';

export async function searchEntities(filterInput: SearchEntitiesFilterInput) {
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  const data = await queryClient.fetchInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      let { data, errors } = await graphqlClient.queries.searchEntities({
        ...listOptions,
        pageStart: pageParam,
      });

      const suggest = data?.suggest;

      if (suggest) {
        const updatedResults = await graphqlClient.queries.searchEntities({
          ...listOptions,
          query: suggest,
          pageStart: pageParam,
        });
        data = updatedResults.data;
        errors = updatedResults.errors;
      }

      if (errors?.length) {
        throw errors;
      }

      return {
        entities: compact(
          data?.hits?.map((hit) => hit?._source)
        ) as SearchEntityItem[],
        pageParam: pageParam + listOptions.pageSize,
        total: data?.total ?? 0,
        suggest,
      };
    },
  });

  return {
    entities: data.pages.flatMap((page) => page.entities),
    total: data.pages?.[0]?.total ?? 0,
    suggest: data.pages?.[0]?.suggest,
  };
}
