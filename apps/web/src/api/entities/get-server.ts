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
import { V6Client } from '@aws-amplify/api-graphql';
import type { Schema } from '@/schema';

/**
 * Utility to stream current user's public profile on server side
 *
 * @param filterInput - Input filters for the graphql query
 *
 * @param [externalGraphqlClient] - Optional external GraphQL client.
 * If provided, this client will be used instead of creating a new one. This allows for
 * reuse of the client across multiple queries, improving performance and maintaining
 * consistency when multiple queries are made in a single request or operation.
 *
 * @returns - Returns void promise after starting prefetching the query
 */
export async function getEntity(
  filterInput: GetEntityFilterInput,
  externalGraphqlClient?: V6Client<Schema>
) {
  const queryKey = getEntityQueryKey(filterInput);
  const getOptions = getEntityVariables(filterInput);
  const graphqlClient =
    externalGraphqlClient || (await getServerGraphqlClient());

  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey,
    async queryFn() {
      const { data: entity, errors } = await graphqlClient.models.Entity.get(
        getOptions,
        { selectionSet: entitySelectionSet }
      );
      if (errors?.length) {
        throw errors;
      }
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
      if (errors?.length) {
        throw errors;
      }
      return entity as ParentEntityItem | null;
    }
  });
}
