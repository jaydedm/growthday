// 'use client';

// import { produce } from 'immer';
// import dottie from 'dottie';
// import { createQueryKey } from '@/utils/create-query-key';
// import { useQueryClient } from '@tanstack/react-query';
// import {
//   ListMediaComments,
//   ListMediaCommentsQuery,
// } from '../../graphql/queries/list-media-comments.generated';
// import { useGraphqlMutation } from '@/utils/react-query-client';
// import { CreateMediaComment } from '../../graphql/mutations/create-media-comment.generated';
// import { v4 } from 'uuid';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { useEffect } from 'react';
// import { OnCreateMediaComment } from '../../graphql/subscriptions/on-create-media-comment.generated';
// import { authStore } from '@/stores/auth-store';

// export function useCreateMediaCommentMutation(entityId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListMediaComments, { entityId });

//   return useGraphqlMutation(
//     CreateMediaComment,
//     { entityId },
//     {
//       onMutate: (variables) => {
//         const previousComments =
//           queryClient.getQueryData<ListMediaCommentsQuery>(queryKey);

//         const newComment = {
//           authorID: variables.authorID,
//           content: variables.content,
//           commentAuthorId: variables.commentAuthorId,
//           entityId: variables.entityId as string,
//           commentRepliesId: variables.commentRepliesId,
//           id: v4(),
//           createdAt: new Date().toISOString(),
//         };

//         queryClient.setQueryData<ListMediaCommentsQuery>(
//           queryKey,
//           getNewComments(previousComments, newComment)
//         );

//         return { previousComments };
//       },
//       onError: (error, newComment, context) => {
//         console.error('Error creating media comment: ', error, newComment);
//         queryClient.setQueryData(queryKey, context?.previousComments);
//       },
//       onSuccess: (data, _, context) => {
//         const newMediaComment = data.mediaComment;

//         if (!newMediaComment) return;

//         queryClient.setQueryData(
//           queryKey,
//           getNewComments(context.previousComments, newMediaComment)
//         );
//       },
//     }
//   );
// }

// export function useOnCreateMediaCommentSubscription(mediaId: string) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListMediaComments, { mediaId });
//   const graphqlClient = useGraphqlClient();

//   useEffect(() => {
//     if (!graphqlClient || !mediaId) return;

//     const subcription = graphqlClient
//       .graphql({
//         query: OnCreateMediaComment,
//         variables: { mediaId },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const newMediaComment = data.mediaComment;
//           if (!newMediaComment) return;
//           // if current user is author then cache is
//           // updated via useCreateMediaCommentMutation
//           if (newMediaComment.authorID === authStore.get.user()?.userId) return;

//           const previousComments =
//             queryClient.getQueryData<ListMediaCommentsQuery>(queryKey);

//           queryClient.setQueryData(
//             queryKey,
//             getNewComments(previousComments, newMediaComment)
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

// const getNewComments = (
//   previousComments: ListMediaCommentsQuery | undefined,
//   newComment: NonNullable<
//     NonNullable<ListMediaCommentsQuery['mediaComments']>['items'][number]
//   >
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     dottie.set(
//       previousComments,
//       'mediaComments.items',
//       previousComments?.mediaComments?.items ?? []
//     );

//     if (newComment.commentRepliesId) {
//       previousComments?.mediaComments?.items.forEach((comment) => {
//         if (comment?.id === newComment.commentRepliesId) {
//           dottie.set(comment!, 'replies.items', comment?.replies?.items ?? []);
//           comment?.replies?.items.push(newComment);
//         }
//       });
//     } else {
//       previousComments.mediaComments?.items.push(newComment);
//     }
//   });
