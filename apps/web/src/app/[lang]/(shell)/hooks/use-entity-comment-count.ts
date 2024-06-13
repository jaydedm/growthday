// 'use client';

// import { useQuery, useQueryClient } from '@tanstack/react-query';
// import { GetEntityCommentCount } from '../graphql/queries/get-entity-comment-count.generated';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { useEffect, useMemo } from 'react';
// import { OnCreateComment } from '../learn/graphql/subscriptions/on-create-comment.generated';
// import { authStore } from '@/stores/auth-store';
// import { OnDeleteComment } from '../learn/graphql/subscriptions/on-delete-comment.generated';

// export const useEntityCommentCount = (entityId: string) => {
//   const graphqlClient = useGraphqlClient();
//   const queryClient = useQueryClient();

//   const userProfileOwner = authStore.useTracked.userId();

//   const queryKey = useMemo(() => [entityId, 'commentCount'], [entityId]);

//   const { data: commentCount = 0 } = useQuery({
//     queryKey,
//     queryFn: async () => {
//       const { data, errors } = await graphqlClient.graphql({
//         query: GetEntityCommentCount,
//         variables: {
//           entityId: entityId,
//         },
//       });

//       if (errors || data.getCommentCountByEntityId?.error) {
//         const error =
//           data?.getCommentCountByEntityId?.error ?? 'Internal Server Error';

//         console.error(error);
//         throw new Error(error);
//       }

//       return data.getCommentCountByEntityId?.count as number;
//     },
//   });

//   useEffect(() => {
//     const createSubscription = graphqlClient
//       .graphql({
//         query: OnCreateComment,
//         variables: { entityId, userProfileOwner },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const newMediaComment = data.comment;
//           if (!newMediaComment) return;

//           queryClient.setQueryData<number>(
//             queryKey,
//             (prevCount) => (prevCount ?? 0) + 1
//           );
//         },
//         error: (error) => {
//           console.error(error);
//         },
//       });

//     const deleteSubscription = graphqlClient
//       .graphql({
//         query: OnDeleteComment,
//         variables: { entityId },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const deletedComment = data.comment;
//           if (!deletedComment) return;

//           queryClient.setQueryData<number>(queryKey, (prevCount) =>
//             prevCount ? prevCount - 1 : 0
//           );
//         },
//         error: (error) => {
//           console.error(error);
//         },
//       });

//     return () => {
//       createSubscription.unsubscribe();
//       deleteSubscription.unsubscribe();
//     };
//   }, [entityId, graphqlClient, queryClient, queryKey, userProfileOwner]);

//   return commentCount;
// };
