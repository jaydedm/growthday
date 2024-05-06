'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreateEntitySocialProofLike } from '../../graphql/mutations/create-entity-social-proof-like.generated';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { MutateEntitySocialProofLikeCount } from '../../graphql/mutations/mutate-entity-social-proof-like-count.generated';
import { GetEntitySocialProofQuery } from '../../graphql/queries/get-entity-social-proof.generated';
import { authStore } from '@/stores/auth-store';
import { entitySocialProofQueryKey } from './read';

export const useCreateEntitySocialProofLikeMutation = () => {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const userProfileOwner = authStore.get.user()?.userId;

  return useMutation({
    mutationFn: async (data: {
      entityId: string;
      socialProof: GetEntitySocialProofQuery['getEntitySocialProof'];
    }) => {
      const entitySocialProofLike = await graphqlClient.graphql({
        query: CreateEntitySocialProofLike,
        variables: {
          userProfileOwner: userProfileOwner!,
          entitySocialProofEntityId: data.entityId,
        },
      });

      if (!entitySocialProofLike?.data?.createEntityLike) {
        throw new Error(
          `Failed to create social proof like for entity ${data.entityId}`
        );
      }

      const updatedSocialProof = await graphqlClient.graphql({
        query: MutateEntitySocialProofLikeCount,
        variables: {
          entityId: data.entityId,
          _version: data.socialProof?._version!,
          currentLikesCount: data.socialProof?.likesCount ?? 0,
          likesCount: (data.socialProof?.likesCount ?? 0) + 1,
        },
      });

      if (!updatedSocialProof?.data?.updateEntitySocialProof?.likesCount) {
        throw new Error(
          `Failed to increment likes count on social proof for entity ${data.entityId}`
        );
      }

      return entitySocialProofLike;
    },

    onMutate: (variables) => {
      const newEntitySocialProofLike = {
        _version: 1,
        userProfileOwner,
        entitySocialProofEntityId: variables.entityId,
      };
      const queryKey = entitySocialProofQueryKey(variables.entityId);

      const previousEntitySocialProof =
        queryClient.getQueryData<
          GetEntitySocialProofQuery['getEntitySocialProof']
        >(queryKey);

      const newEntitySocialProof = {
        ...previousEntitySocialProof,
        _version: previousEntitySocialProof?._version! + 1,
        likes: {
          items: [newEntitySocialProofLike],
        },
      };

      queryClient.setQueryData(queryKey, newEntitySocialProof);

      return { previousEntitySocialProof };
    },
    onError: (error, variables, context) => {
      console.error(error);

      const queryKey = entitySocialProofQueryKey(variables.entityId);
      queryClient.setQueryData(queryKey, context?.previousEntitySocialProof);
    },
    onSuccess: (data, variables, context) => {
      const newSocialProofLike = data?.data?.createEntityLike;

      if (!newSocialProofLike) return;

      const newEntitySocialProof = {
        ...context.previousEntitySocialProof,
        _version: context.previousEntitySocialProof?._version!,
        likes: {
          items: [newSocialProofLike],
        },
      };

      const queryKey = entitySocialProofQueryKey(variables.entityId);
      queryClient.setQueryData(queryKey, newEntitySocialProof);
    },
  });
};
