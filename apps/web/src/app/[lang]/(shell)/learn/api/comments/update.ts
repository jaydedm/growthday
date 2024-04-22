// 'use client';

// import { produce } from 'immer';
// import { createQueryKey } from '@/utils/create-query-key';
// import { useQueryClient } from '@tanstack/react-query';
// import {
//   ListMediaComments,
//   ListMediaCommentsQuery,
// } from '../../graphql/queries/list-media-comments.generated';
// import { useGraphqlMutation } from '@/utils/react-query-client';
// import { UpdateMediaComment } from '../../graphql/mutations/update-media-comment.generated';
// import { authStore } from '@/stores/auth-store';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import dottie from 'dottie';
// import { useEffect } from 'react';
// import { OnUpdateMediaCommentSubscription } from '../../graphql/subscriptions/on-update-media-comment.generated';

// export function useUpdateMediaCommentMutation(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListMediaComments, { mediaId });

//   return useGraphqlMutation(
//     UpdateMediaComment,
//     {},
//     {
//       onMutate: async (variables) => {
//         await queryClient.cancelQueries({ queryKey });
//         const previousComments =
//           queryClient.getQueryData<ListMediaCommentsQuery>(queryKey);

//         queryClient.setQueryData<ListMediaCommentsQuery>(
//           queryKey,
//           getUpdatedComments(
//             previousComments,
//             variables as Required<typeof variables>
//           )
//         );

//         return { previousComments };
//       },
//       onError: (error, previousComment, context) => {
//         console.error('Error updating record: ', error, previousComment);
//         queryClient.setQueryData(queryKey, context?.previousComments);
//       },
//     }
//   );
// }

// export function useOnUpdateMediaCommentSubscription(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListMediaComments, { mediaId });
//   const graphqlClient = useGraphqlClient();

//   useEffect(() => {
//     if (!graphqlClient || !mediaId) return;

//     const subcription = graphqlClient
//       .graphql({
//         query: OnUpdateMediaCommentSubscription,
//         variables: { mediaId },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const updatedComment = data.updatedComment;
//           if (!updatedComment) return;
//           // if current user is author then cache is
//           // updated via useUpdateMediaCommentMutation
//           if (updatedComment.authorID === authStore.get.user()?.userId) return;

//           const previousComments =
//             queryClient.getQueryData<ListMediaCommentsQuery>(queryKey);

//           queryClient.setQueryData(
//             queryKey,
//             getUpdatedComments(previousComments, updatedComment)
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

// const getUpdatedComments = (
//   previousComments: ListMediaCommentsQuery | undefined,
//   updatedComment: Pick<
//     NonNullable<
//       NonNullable<ListMediaCommentsQuery['mediaComments']>['items'][number]
//     >,
//     'content' | 'commentRepliesId' | 'id'
//   >
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     dottie.set(
//       previousComments,
//       'mediaComments.items',
//       previousComments?.mediaComments?.items ?? []
//     );

//     previousComments.mediaComments?.items.forEach((comment) => {
//       if (comment && updatedComment?.commentRepliesId) {
//         comment.replies?.items?.forEach((reply) => {
//           if (reply && reply.id === updatedComment.id) {
//             reply.content = updatedComment.content ?? '';
//           }
//         });
//       } else {
//         if (comment && comment.id === updatedComment?.id) {
//           comment.content = updatedComment.content ?? '';
//         }
//       }
//     });
//   });
