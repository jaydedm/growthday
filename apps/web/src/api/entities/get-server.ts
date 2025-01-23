'use server';

import { getServerQueryClient } from '@/libs/react-query/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import {
  GetEntityFilterInput,
  getEntityQueryKey,
  getEntityVariables
} from './query-options';
import {
  EntityItem,
  entitySelectionSet,
  ParentEntityItem,
  parentEntitySelectionSet
} from './types';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

/**
 * Utility to stream current user's public profile on server side
 *
 * @param filterInput - Input filters for the graphql query
 *
 * @returns - Returns void promise after starting prefetching the query
 */
export async function getEntity(filterInput: GetEntityFilterInput) {
  const queryKey = getEntityQueryKey(filterInput);
  const getOptions = getEntityVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey,
    async queryFn() {
      const { data: entity, errors } = await graphqlClient.models.Entity.get(
        getOptions,
        { selectionSet: entitySelectionSet }
      );
      throwGraphqlError(errors);
      return entity as EntityItem | null;
    }
  });
}

export async function getParentEntity(filterInput: GetEntityFilterInput) {
  const queryKey = getEntityQueryKey(filterInput);
  const getOptions = getEntityVariables(filterInput);
  const queryClient = getServerQueryClient();
  const graphqlClient = await getServerGraphqlClient();

  return queryClient.fetchQuery({
    queryKey,
    async queryFn() {
      const { data: entity, errors } = await graphqlClient.models.Entity.get(
        getOptions,
        { selectionSet: parentEntitySelectionSet }
      );
      throwGraphqlError(errors);
      return entity as ParentEntityItem | null;
    }
  });
}
