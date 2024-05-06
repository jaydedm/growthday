'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DeleteEntitySocialProofLike } from '../../graphql/mutations/delete-entity-social-proof-like.generated';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { MutateEntitySocialProofLikeCount } from '../../graphql/mutations/mutate-entity-social-proof-like-count.generated';
import { GetEntitySocialProofQuery } from '../../graphql/queries/get-entity-social-proof.generated';
import { entitySocialProofQueryKey } from './read';

export const useDeleteEntitySocialProofLikeMutation = () => {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();

  return useMutation({
    mutationFn: async (data: {
      socialProof: GetEntitySocialProofQuery['getEntitySocialProof'];
      entitySocialProofLikeId: string;
    }) => {
      const deletedLike = await graphqlClient.graphql({
        query: DeleteEntitySocialProofLike,
        variables: {
          id: data.entitySocialProofLikeId,
          _version: 1,
        },
      });

      if (!deletedLike?.data?.deleteEntityLike?.entitySocialProofEntityId) {
        throw new Error(
          `Failed to delete social proof like ${data.entitySocialProofLikeId}`
        );
      }

      const updatedSocialProof = await graphqlClient.graphql({
        query: MutateEntitySocialProofLikeCount,
        variables: {
          entityId: data.socialProof?.entityId!,
          _version: data.socialProof?._version!,
          currentLikesCount: data.socialProof?.likesCount!,
          likesCount: data.socialProof?.likesCount
            ? data.socialProof.likesCount - 1
            : 0,
        },
      });

      if (!updatedSocialProof?.data?.updateEntitySocialProof?.entityId) {
        throw new Error(
          `Failed to decrement likes counter on social proof ${data.socialProof?.entityId}`
        );
      }

      return updatedSocialProof;
    },
    onMutate: (variables) => {
      const queryKey = entitySocialProofQueryKey(
        variables.socialProof?.entityId!
      );

      const previousEntitySocialProof =
        queryClient.getQueryData<
          GetEntitySocialProofQuery['getEntitySocialProof']
        >(queryKey);

      const newEntitySocialProof = {
        ...previousEntitySocialProof,
        _version: previousEntitySocialProof?._version! + 1,
        likes: {
          items: [],
        },
      };

      queryClient.setQueryData(queryKey, newEntitySocialProof);

      return {
        previousEntitySocialProof,
      };
    },
    onError: (error, variables, context) => {
      console.error(error);

      const queryKey = entitySocialProofQueryKey(
        variables.socialProof?.entityId!
      );

      queryClient.setQueryData(queryKey, context?.previousEntitySocialProof);
    },
    onSuccess: (data, variables, context) => {
      const newEntitySocialProof = data.data.updateEntitySocialProof;

      if (!newEntitySocialProof) return;

      const queryKey = entitySocialProofQueryKey(
        variables.socialProof?.entityId!
      );

      queryClient.setQueryData(queryKey, {
        ...newEntitySocialProof,
        _version: newEntitySocialProof?._version!,
        likes: {
          items: [],
        },
      });
    },
  });
};
