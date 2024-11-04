import { useGraphqlClient } from '@/libs/amplify/client';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { getEntityQueryKey } from '../entities/query-options';

export function useOnUpdateSocialProof(parentId: string) {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const queryKey = getEntityQueryKey({ id: parentId });

  useEffect(() => {
    const sub = graphqlClient.models.SocialProof.onUpdate({
      filter: {
        parentId: {
          eq: parentId
        }
      }
    }).subscribe({
      next: (value) => {
        const previousEntityData = queryClient.getQueryData(queryKey);
        queryClient.setQueryData(queryKey, (oldData: any) => ({
          ...oldData,
          socialProof: value
        }));
      },
      error: (error) => {
        console.error('entity subscription error', error);
      }
    });
    return () => {
      sub.unsubscribe();
    };
  }, [parentId, queryClient, graphqlClient.models.SocialProof, queryKey]);
}
