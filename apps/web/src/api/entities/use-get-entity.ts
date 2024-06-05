import { useQuery, QueryKey } from '@tanstack/react-query';
import { GetEntityQueryVariables } from '@/__generated__/API';
// import { listNotesByEntityQueryKey } from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { entitySelectionSet } from './types';
import { EntityItem } from './types';

export function useGetEntity(variables: GetEntityQueryVariables) {
  const queryKey = ['getEntity', variables] as QueryKey;
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.Entity.get(
        {
          ...variables,
        },
        {
          selectionSet: entitySelectionSet,
        }
      );
      if (errors?.length) {
        throw errors;
      }
      return data;
    },
  });
}
