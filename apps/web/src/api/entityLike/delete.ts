// import { DeleteEntityLikeInput, Entity } from '@/__generated__/API';
// import { useMutation, useQueryClient } from '@tanstack/react-query';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import {
//   EntityLikeSelectionSetResponse,
//   getUserEntityLikeQueryKey,
// } from '@/api/entityLike/read';
// import {
//   entitySocialProofQueryKey,
//   SocialProofQueryResponse,
//   upsertSocialProofLikeCount,
// } from '@/api/entitySocialProof/read';
//
// /**
//  * Type definition for the variables required to delete an entity like.
//  * Extends DeleteEntityLikeInput and includes the entityId.
//  */
// export type DeleteEntityLikeVariables = DeleteEntityLikeInput & {
//   entityId: Entity['slugId'];
// };
//
// /**
//  * Custom hook to delete an entity like.
//  * Utilizes useMutation from react-query to handle the mutation.
//  *
//  * @returns - The mutation object returned by useMutation.
//  */
// export function useDeleteEntityLike() {
//   const graphql = useGraphqlClient();
//   const queryClient = useQueryClient();
//
//   /**
//    * Mutation function to delete an entity like.
//    *
//    * @param payload - The variables required to delete the entity like.
//    */
//   return useMutation({
//     async mutationFn(payload: DeleteEntityLikeVariables) {
//       const response = await graphql.models.EntityLike.delete({
//         id: payload.id,
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//     },
//     /**
//      * Function to handle optimistic updates before the mutation is fired.
//      *
//      * @param payload - The variables required to delete the entity like.
//      * @returns - The previous state of the entity like and social proof.
//      */
//     async onMutate(payload) {
//       const entityLikeQueryKey = getUserEntityLikeQueryKey(payload.entityId);
//       const socialProofQueryKey = entitySocialProofQueryKey(payload.entityId);
//
//       // Cancel any outgoing queries for the entity like and social proof
//       const likeQueryCancel = queryClient.cancelQueries({
//         queryKey: entityLikeQueryKey,
//       });
//       const socialProofQueryCancel = queryClient.cancelQueries({
//         queryKey: socialProofQueryKey,
//       });
//
//       await Promise.allSettled([likeQueryCancel, socialProofQueryCancel]);
//
//       // Get the previous state of the entity like and set it to null
//       const previousEntityLike =
//         queryClient.getQueryData<EntityLikeSelectionSetResponse | null>(
//           entityLikeQueryKey
//         );
//       queryClient.setQueryData<EntityLikeSelectionSetResponse | null>(
//         entityLikeQueryKey,
//         null
//       );
//
//       // Get the previous state of the social proof and decrement the like count
//       const previousSocialProof =
//         queryClient.getQueryData<SocialProofQueryResponse | null>(
//           entitySocialProofQueryKey(payload.entityId)
//         );
//       queryClient.setQueryData<SocialProofQueryResponse | null>(
//         entitySocialProofQueryKey(payload.entityId),
//         (old) =>
//           upsertSocialProofLikeCount(
//             old,
//             payload.entityId,
//             (count) => count - 1
//           )
//       );
//
//       return { previousEntityLike, previousSocialProof };
//     },
//     /**
//      * Function to handle errors during the mutation.
//      *
//      * @param _ - The error object.
//      * @param payload - The variables required to delete the entity like.
//      * @param context - The context object containing the previous state.
//      */
//     onError(_, payload, context) {
//       if (context) {
//         const entityLikeQueryKey = getUserEntityLikeQueryKey(payload.entityId);
//         const socialProofQueryKey = entitySocialProofQueryKey(payload.entityId);
//
//         // Rollback to the previous state in case of an error
//         queryClient.setQueryData(
//           entityLikeQueryKey,
//           context.previousEntityLike
//         );
//         queryClient.setQueryData(
//           socialProofQueryKey,
//           context.previousSocialProof
//         );
//       }
//     },
//   });
// }

export { }
