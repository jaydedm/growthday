'use client';

import compact from 'lodash-es/compact';
import {
  infiniteListEntitiesQueryKey,
  listEntitiesQueryKey
} from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ListEntitiesQueryVariables } from '@/__generated__/API';

export function useListEntities(variables: ListEntitiesQueryVariables) {
  const queryKey = listEntitiesQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await graphqlClient.models.Entity.list({
        ...variables,
        limit: variables.limit as number | undefined,
        filter: variables.filter as any,
      });
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    select: (data) => compact(data)
  });
}

export function useInfiniteListEntities(variables: ListEntitiesQueryVariables) {
  const queryKey = infiniteListEntitiesQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    queryKey,
    queryFn:  async ({ pageParam }: { pageParam?: string | null }) => {
      const { data: entities, errors, nextToken } =
        await graphqlClient.models.Entity.list({
          ...variables,
          limit: variables.limit as number | undefined,
          filter: variables.filter as any,
          nextToken: pageParam
        });

      if (errors?.length) {
        throw errors;
      }

      return { data: entities, nextToken };
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => {
      return lastPage?.nextToken;
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.data))
  });
}
