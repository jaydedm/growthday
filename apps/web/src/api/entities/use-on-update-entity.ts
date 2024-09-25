import { EntityLiveState, GetEntityQueryVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { getEntityQueryKey } from './query-options';

export function useOnUpdateEntity(variables: GetEntityQueryVariables) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const queryKey = getEntityQueryKey(variables);

  useEffect(() => {
    const sub = graphqlClient.models.Entity.onUpdate({
      filter: {
        slugId: {
          eq: variables.slugId
        }
      },
      selectionSet: ['slugId', 'liveState']
    }).subscribe({
      next: (value) => {
        queryClient.setQueryData(queryKey, (oldData: any) => ({...oldData, liveState: value.liveState}))
      },
      error: (error) => {
        console.error('entity subscription error', error);
      }
    });
    return () => {
      sub.unsubscribe();
    };
  }, [graphqlClient.models.Entity, variables.slugId, queryClient, queryKey]);
}
