'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Entity } from '@/__generated__/API';
import { SelectionSet } from 'aws-amplify/data';
import type { Schema } from '@/schema';

export const entitySocialProofQueryKey = (entityId: string) => [
  entityId,
  'socialProof',
];

const socialProofSelectionSet = ['likesCount', 'entityId'] as const;

export type SocialProofQueryResponse = SelectionSet<
  Schema['SocialProof']['type'],
  typeof socialProofSelectionSet
>;

export function upsertSocialProofLikeCount(
  old: SocialProofQueryResponse | undefined | null,
  entityId: Entity['slugId'],
  updater: (oldCount: number) => number
): SocialProofQueryResponse {
  const newCount = updater(old?.likesCount ?? 0);
  return {
    entityId,
    likesCount: newCount,
  };
}

export const useEntitySocialProofQuery = (entityId: string) => {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Subscribe to current entity ID
    const subscriptionFilter = {
      entityId: { eq: entityId },
    };

    const updateStore = (data: SocialProofQueryResponse) =>
      queryClient.setQueryData<SocialProofQueryResponse>(
        entitySocialProofQueryKey(data.entityId),
        data
      );

    // Listen to create social proof for this entity ID
    const createSubscription = graphqlClient.models.SocialProof.onCreate({
      selectionSet: socialProofSelectionSet,
      filter: subscriptionFilter,
    }).subscribe({
      next: updateStore,
    });

    // Listen to update social proof for this entity ID
    const deleteSubscription = graphqlClient.models.SocialProof.onUpdate({
      selectionSet: socialProofSelectionSet,
      filter: subscriptionFilter,
    }).subscribe({
      next: updateStore,
    });

    return () => {
      // Unsubscribe on unmont
      createSubscription.unsubscribe();
      deleteSubscription.unsubscribe();
    };
  }, [entityId, graphqlClient.models.SocialProof, queryClient]);

  return useQuery({
    queryKey: entitySocialProofQueryKey(entityId),
    queryFn: async () => {
      // Get the social proof for the current entity
      const { data, errors } = await graphqlClient.models.SocialProof.get(
        { entityId },
        {
          selectionSet: socialProofSelectionSet,
        }
      );

      if (errors?.length) {
        throw errors;
      }

      return data;
    },
  });
};
