// 'use client';
//
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { useQuery } from '@tanstack/react-query';
// import { Entity } from '@/__generated__/API';
// import { SelectionSet } from 'aws-amplify/data';
// import type { Schema } from '@/schema';
//
// export const entitySocialProofQueryKey = (entityId: string) => [
//   entityId,
//   'socialProof',
// ];
//
// const socialProofSelectionSet = ['likesCount', 'entityId'] as const;
//
// export type SocialProofQueryResponse = SelectionSet<
//   Schema['SocialProof']['type'],
//   typeof socialProofSelectionSet
// >;
//
// export function upsertSocialProofLikeCount(
//   old: SocialProofQueryResponse | undefined | null,
//   entityId: Entity['slugId'],
//   updater: (oldCount: number) => number
// ): SocialProofQueryResponse {
//   const newCount = updater(old?.likesCount ?? 0);
//   return {
//     entityId,
//     likesCount: newCount,
//   };
// }
//
// export const useEntitySocialProofQuery = (entityId: string) => {
//   const graphqlClient = useGraphqlClient();
//
//   return useQuery({
//     queryKey: entitySocialProofQueryKey(entityId),
//     queryFn: async () => {
//       // Get the social proof for the current entity
//       const { data, errors } = await graphqlClient.models.SocialProof.get(
//         { entityId },
//         {
//           selectionSet: socialProofSelectionSet,
//         }
//       );
//
//       if (errors?.length) {
//         throw errors;
//       }
//
//       return data;
//     },
//   });
// };

export { }
