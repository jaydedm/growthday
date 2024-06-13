// 'use client';

// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { GetEntitySocialProofQuery } from '../../graphql/queries/get-entity-social-proof.generated';
// import { authStore } from '@/stores/auth-store';
// import { entitySocialProofQueryKey } from './read';
// import { UpdateEntityLikesCount } from '../../graphql/mutations/update-entity-like-count.generated';
// import { EntityLikeMutation } from '@/__generated__/API';

// export const useCreateEntitySocialProofLikeMutation = () => {
//   const queryClient = useQueryClient();
//   const graphqlClient = useGraphqlClient();
//   const userProfileOwner = authStore.useTracked.userId();

//   return useMutation({
//     mutationFn: async (data: {
//       entityId: string;
//       socialProof: GetEntitySocialProofQuery['getEntitySocialProof'];
//     }) => {
//       const response = await graphqlClient.graphql({
//         query: UpdateEntityLikesCount,
//         variables: {
//           entityId: data.entityId,
//           currentLikesCount: data.socialProof?.likesCount!,
//           likeMutation: EntityLikeMutation.Increment,
//           entitySocialProofVersion: data.socialProof?._version!,
//         },
//       });

//       if (response.data.updateEntityLikesCount.error || response.errors) {
//         throw new Error(
//           `Failed to create entity like on entity ${data.entityId} - ${response.data.updateEntityLikesCount.error}`
//         );
//       }

//       return response;
//     },

//     onMutate: (variables) => {
//       const newEntitySocialProofLike = {
//         _version: 1,
//         userProfileOwner,
//         entitySocialProofEntityId: variables.entityId,
//       };
//       const queryKey = entitySocialProofQueryKey(variables.entityId);

//       const previousEntitySocialProof =
//         queryClient.getQueryData<
//           GetEntitySocialProofQuery['getEntitySocialProof']
//         >(queryKey);

//       const newEntitySocialProof = {
//         ...previousEntitySocialProof,
//         _version: previousEntitySocialProof?._version! + 1,
//         likesCount: previousEntitySocialProof?.likesCount! + 1,
//         likes: {
//           items: [newEntitySocialProofLike],
//         },
//       };

//       queryClient.setQueryData(queryKey, newEntitySocialProof);

//       return { previousEntitySocialProof };
//     },
//     onError: (error, variables, context) => {
//       console.error(error);

//       const queryKey = entitySocialProofQueryKey(variables.entityId);
//       queryClient.setQueryData(queryKey, context?.previousEntitySocialProof);
//     },
//     onSuccess: (data, variables, context) => {
//       const newLikeId =
//         data?.data?.updateEntityLikesCount?.createdOrDeletedEntityLikeId;

//       if (!newLikeId) return;

//       const newEntitySocialProof = {
//         ...context.previousEntitySocialProof,
//         _version: context.previousEntitySocialProof?._version! + 1,
//         likesCount: context?.previousEntitySocialProof?.likesCount! + 1,
//         likes: {
//           items: [
//             {
//               id: newLikeId,
//               _version: 1,
//               userProfileOwner,
//               entitySocialProofEntityId: variables.entityId,
//             },
//           ],
//         },
//       };

//       const queryKey = entitySocialProofQueryKey(variables.entityId);
//       queryClient.setQueryData(queryKey, newEntitySocialProof);
//     },
//   });
// };
