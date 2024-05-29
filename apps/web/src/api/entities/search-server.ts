'use server';

import SearchEntitiesQuery from './search-entities.graphql';
import { SearchEntityItem } from './types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import compact from 'lodash-es/compact';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables,
} from './query-options';

export async function searchEntities(
  filterInput: SearchEntitiesFilterInput = {}
) {
  const queryKey = searchEntitiesQueryKey(filterInput);
  const listOptions = searchEntitiesVariables(filterInput);
  const graphqlClient = getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  const data = await queryClient.fetchInfiniteQuery({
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
  });

  return data.pages.flatMap((page) => page.entities);
}
