'use server';

import { getServerQueryClient } from '@/utils/react-query-server';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import {
  GetEntityFilterInput,
  getEntityQueryKey,
  getEntityVariables,
} from './query-options';
import {
  EntityItem,
  entitySelectionSet,
  ParentEntityItem,
  parentEntitySelectionSet,
} from './types';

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
      if (errors?.length) {
        throw errors;
      }
      return entity as EntityItem;
    },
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
      return entity as ParentEntityItem;
    },
  });
}
