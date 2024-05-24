// 'use client';

// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { useQueryClient } from '@tanstack/react-query';
// import { useEffect } from 'react';
// import { OnUpdateEntitySocialProof } from '../../graphql/subscriptions/on-update-entity-social-proof.generated';
// import { GetEntitySocialProofQuery } from '../../graphql/queries/get-entity-social-proof.generated';
// import { entitySocialProofQueryKey } from './read';

// export function useOnUpdateEntitySocialProofSubscription(entityId: string) {
//   const queryClient = useQueryClient();
//   const graphqlClient = useGraphqlClient();

//   useEffect(() => {
//     if (!graphqlClient || !entityId) return;

//     const subscription = graphqlClient
//       .graphql({
//         query: OnUpdateEntitySocialProof,
//         variables: { entityId },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const entitySocialProof = data.onUpdateEntitySocialProof;
//           if (!entitySocialProof) return;

//           const queryKey = entitySocialProofQueryKey(entityId);
//           const previousSocialProof =
//             queryClient.getQueryData<
//               GetEntitySocialProofQuery['getEntitySocialProof']
//             >(queryKey);

//           const newSocialProof = {
//             ...(previousSocialProof ?? entitySocialProof),
//             _version: entitySocialProof._version!,
//             likesCount: entitySocialProof?.likesCount,
//           };

//           queryClient.setQueryData<
//             GetEntitySocialProofQuery['getEntitySocialProof']
//           >(queryKey, newSocialProof);
//         },
//         error: (error) => {
//           console.error(error);
//         },
//       });

//     return () => {
//       subscription.unsubscribe();
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);
// }
