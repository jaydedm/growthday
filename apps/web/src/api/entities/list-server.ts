'use server';

import { listEntitySelectionSet, ListEntityItem } from './types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import compact from 'lodash-es/compact';
import {
  ListEntitiesFilterInput,
  listEntitiesQueryKey,
  listEntitiesVariables,
} from './query-options';

export async function listEntities(filterInput: ListEntitiesFilterInput) {
  const queryKey = listEntitiesQueryKey(filterInput);
  const variables = listEntitiesVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const data = await queryClient.fetchInfiniteQuery({
    initialPageParam: undefined as unknown as string,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const {
        data: entities,
        errors,
        nextToken,
      } = await graphqlClient.models.Entity.listEntityByEntityTypeAndPublishAt(
        {
          entityType: variables.entityType,
          publishAt: variables.publishAt as any,
        },
        {
          limit: variables.limit,
          nextToken: pageParam,
          sortDirection: variables.sortDirection,
          selectionSet: listEntitySelectionSet,
        }
      );

      if (errors?.length) {
        throw errors;
      }
      return {
        entities: compact(entities) as unknown as ListEntityItem[],
        pageParam: nextToken,
      };
    },
  });

  return data.pages.flatMap((page) => page.entities);
}
