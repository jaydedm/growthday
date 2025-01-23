'use client';

import { ListEntityItem, listEntitySelectionSet } from './types';
import compact from 'lodash-es/compact';
import {
  ListEntitiesFilterInput,
  listEntitiesQueryKey,
  listEntitiesVariables
} from './query-options';

import { useGraphqlClient } from '@/libs/amplify/client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useListEntities(filterInput: ListEntitiesFilterInput) {
  const queryKey = listEntitiesQueryKey(filterInput);
  const variables = listEntitiesVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: undefined as unknown as string,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const {
        data: entities,
        errors,
        nextToken
      } = await graphqlClient.models.Entity.listEntityByEntityTypeAndPublishAt(
        {
          entityType: variables.entityType as EntityType,
          publishAt: variables.publishAt as any
        },
        {
          limit: variables.limit,
          nextToken: pageParam,
          sortDirection: variables.sortDirection,
          selectionSet: listEntitySelectionSet
        }
      );

      throwGraphqlError(errors);

      return {
        entities: compact(entities) as unknown as ListEntityItem[],
        pageParam: nextToken
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.entities)),

    getNextPageParam: (lastPage) => lastPage?.pageParam
  });
}
