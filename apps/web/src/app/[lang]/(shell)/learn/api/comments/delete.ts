// 'use client';

// import { produce } from 'immer';
// import { authStore } from '@/stores/auth-store';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { createQueryKey } from '@/utils/create-query-key';
// import { useGraphqlMutation } from '@/utils/react-query-client';
// import { useQueryClient } from '@tanstack/react-query';
// import dottie from 'dottie';
// import { useEffect } from 'react';
// import { DeleteMediaComment } from '../../graphql/mutations/delete-media-comment.generated';
// import {
//   ListMediaComments,
//   ListMediaCommentsQuery,
// } from '../../graphql/queries/list-media-comments.generated';
// import { OnDeleteMediaCommentSubscription } from '../../graphql/subscriptions/on-delete-media-comment.generated';

// export function useDeleteMediaCommentMutation(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListMediaComments, { mediaId });

//   return useGraphqlMutation(
//     DeleteMediaComment,
//     {},
//     {
//       onMutate: async (variables) => {
//         await queryClient.cancelQueries({ queryKey });
//         const previousComments =
//           queryClient.getQueryData<ListMediaCommentsQuery>(queryKey);

//         queryClient.setQueryData<ListMediaCommentsQuery>(
//           queryKey,
//           getFreshComments(previousComments, variables.id!)
//         );

//         return { previousComments };
//       },
//       onError: (error, updatedComment, context) => {
//         console.error('Error deleting record: ', error, updatedComment);
//         queryClient.setQueryData(queryKey, context?.previousComments);
//       },
//     }
//   );
// }

// export function useOnDeleteMediaCommentSubscription(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListMediaComments, { mediaId });
//   const graphqlClient = useGraphqlClient();

//   useEffect(() => {
//     if (!graphqlClient || !mediaId) return;

//     const subcription = graphqlClient
//       .graphql({
//         query: OnDeleteMediaCommentSubscription,
//         variables: { mediaId },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const deletedComment = data.deletedComment;
//           if (!deletedComment) return;
//           // if current user is author then cache is
//           // updated via useDeleteMediaCommentMutation
//           if (deletedComment.authorID === authStore.get.user()?.userId) return;

//           const previousComments =
//             queryClient.getQueryData<ListMediaCommentsQuery>(queryKey);

//           queryClient.setQueryData(
//             queryKey,
//             getFreshComments(previousComments, deletedComment.id)
//           );
//         },
//         error: (error) => {
//           console.error(error);
//         },
//       });

//     return () => {
//       subcription.unsubscribe();
//     };
//   }, [graphqlClient, mediaId, queryClient, queryKey]);
// }

// const getFreshComments = (
//   previousComments: ListMediaCommentsQuery | undefined,
//   deletedCommentId: string
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     // set object structure if not exists
//     dottie.set(
//       previousComments,
//       'mediaComments.items',
//       previousComments?.mediaComments?.items ?? []
//     );

//     const parentComments = previousComments.mediaComments?.items ?? [];

//     for (let i = 0; i < parentComments.length; i++) {
//       if (parentComments[i]?.id === deletedCommentId) {
//         parentComments.splice(i, 1);
//         return;
//       }

//       const replies = parentComments[i]?.replies?.items ?? [];

//       for (let j = 0; j < replies.length; j++) {
//         if (replies[j]?.id === deletedCommentId) {
//           replies.splice(j, 1);
//           return;
//         }
//       }
//     }
//   });
