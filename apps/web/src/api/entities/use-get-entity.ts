import { useQuery } from '@tanstack/react-query';
import { GetEntityQueryVariables } from '@/__generated__/API';
import { getEntityQueryKey } from './query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  entitySelectionSet,
  ParentEntityItem,
  parentEntitySelectionSet
} from './types';
import { EntityItem } from './types';

export function useGetEntity(variables: GetEntityQueryVariables) {
  const queryKey = getEntityQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.Entity.get(
        variables,
        { selectionSet: entitySelectionSet }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as EntityItem;
    },
    enabled: !!variables.slugId
  });
}

export function useGetParentEntity(variables: GetEntityQueryVariables) {
  const queryKey = getEntityQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.Entity.get(
        variables,
        { selectionSet: parentEntitySelectionSet }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as ParentEntityItem;
    },
    enabled: !!variables.slugId
  });
}
