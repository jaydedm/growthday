import { GetEntityQueryVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery } from '@tanstack/react-query';
import { getEntityQueryKey } from './query-options';
import {
  EntityItem,
  entitySelectionSet,
  ParentEntityItem,
  parentEntitySelectionSet
} from './types';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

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
      throwGraphqlError(errors);
      return data as EntityItem;
    },
    enabled: !!variables.id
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
      throwGraphqlError(errors);
      return data as ParentEntityItem;
    },
    enabled: !!variables.id
  });
}
