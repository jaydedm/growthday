// 'use client';

// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { useQuery } from '@tanstack/react-query';
// import {
//   GetEntitySocialProof,
//   GetEntitySocialProofQuery,
// } from '../../graphql/queries/get-entity-social-proof.generated';
// import { CreateEntitySocialProof } from '../../graphql/mutations/create-entity-social-proof.generated';
// import { authStore } from '@/stores/auth-store';

// export const entitySocialProofQueryKey = (entityId: string) => [
//   entityId,
//   'socialProof',
// ];

// export const useEntitySocialProofQuery = (entityId: string) => {
//   const graphqlClient = useGraphqlClient();
//   const userProfileOwner = authStore.useTracked.userId();

//   return useQuery({
//     queryKey: entitySocialProofQueryKey(entityId),
//     queryFn: async () => {
//       let socialProof: GetEntitySocialProofQuery['getEntitySocialProof'];

//       const socialProofData = await graphqlClient.graphql({
//         query: GetEntitySocialProof,
//         variables: { entityId, userProfileOwner },
//       });

//       // Has not been created yet so create
//       if (!socialProofData?.data?.getEntitySocialProof?.entityId) {
//         const socialProofData = await graphqlClient.graphql({
//           query: CreateEntitySocialProof,
//           variables: { entityId },
//         });

//         if (!socialProofData?.data?.createEntitySocialProof?.entityId) {
//           throw new Error(
//             `Failed to create social proof for entity ${entityId}`
//           );
//         }

//         socialProof = socialProofData.data.createEntitySocialProof;
//       } else {
//         socialProof = socialProofData.data.getEntitySocialProof;
//       }

//       return socialProof;
//     },
//   });
// };
