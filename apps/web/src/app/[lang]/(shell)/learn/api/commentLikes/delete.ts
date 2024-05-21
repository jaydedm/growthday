// 'use client';

// import { createQueryKey } from '@/utils/create-query-key';
// import {
//   InfiniteData,
//   useMutation,
//   useQueryClient,
// } from '@tanstack/react-query';
// import {
//   ListComments,
//   ListCommentsQuery,
// } from '../../graphql/queries/list-comments.generated';
// import { produce } from 'immer';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { MutateCommentLikeCount } from '../../graphql/mutations/mutate-comment-like-count.generated';
// import { DeleteCommentLike } from '../../graphql/mutations/delete-comment-like.generated';

// type QueryDataType = InfiniteData<ListCommentsQuery, unknown> | undefined;

// export function useDeleteCommentLikeMutation(
//   entityId: string,
//   userProfileOwner: string
// ) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListComments, {
//     entityId,
//     userProfileOwner,
//   });
//   const graphqlClient = useGraphqlClient();

//   return useMutation({
//     mutationFn: async (variables: {
//       commentId: string;
//       commentLikeId: string;
//       commentVersion: number;
//       currentCommentLikes?: number | null;
//     }) => {
//       const newLikesCount = variables.currentCommentLikes
//         ? variables.currentCommentLikes - 1
//         : 0;

//       const commentData = await graphqlClient.graphql({
//         query: MutateCommentLikeCount,
//         variables: {
//           input: {
//             id: variables.commentId,
//             likesCount: newLikesCount,
//             _version: variables.commentVersion,
//           },
//           currentCommentLikes: variables.currentCommentLikes ?? 0,
//         },
//       });

//       if (!commentData?.data?.updatedComment) {
//         throw new Error(
//           `Failed to decrement comment like count on comment ${variables.commentId}`
//         );
//       }

//       const likesData = await graphqlClient.graphql({
//         query: DeleteCommentLike,
//         variables: {
//           input: {
//             // we only care about version 1 comments since
//             // they're only created/destroyed and never updated
//             _version: 1,
//             id: variables.commentLikeId,
//           },
//         },
//       });

//       if (!likesData?.data?.deletedCommentLike) {
//         throw new Error(
//           `Failed to delete comment like ${variables.commentLikeId} on comment ${variables.commentId}`
//         );
//       }

//       return {
//         newCommentLikeCount: commentData.data.updatedComment.likesCount,
//         deletedCommentLikeId: likesData.data.deletedCommentLike.id,
//         newCommentVersion: (variables.commentVersion ?? 0) + 1,
//       };
//     },

//     onMutate: (variables) => {
//       const previousCommentData =
//         queryClient.getQueryData<QueryDataType>(queryKey);

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: previousCommentData?.pageParams!,
//         pages: previousCommentData?.pages.map((page) =>
//           getFreshCommentLikes(
//             page,
//             variables.commentLikeId,
//             (variables.commentVersion ?? 0) + 1
//           )
//         )!,
//       });

//       return { previousCommentData };
//     },
//     onError: (error, variables, context) => {
//       const e = error as { errors?: Array<{ errorType: string }> };

//       if (
//         e.errors?.[0].errorType === 'DynamoDB:ConditionalCheckFailedException'
//       ) {
//         console.error(
//           `Comment like count out of sync - ${variables.commentId}`
//         );
//       }

//       queryClient.setQueryData<QueryDataType>(
//         queryKey,
//         context?.previousCommentData
//       );
//     },
//   });
// }

// const getFreshCommentLikes = (
//   previousComments: ListCommentsQuery | undefined,
//   deletedCommentLikeId: string,
//   newCommentVersion: number
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     const parentComments = previousComments.comments?.items ?? [];

//     for (const comment of parentComments) {
//       const commentLikes = comment?.likes?.items ?? [];

//       for (let i = 0; i < commentLikes.length; i++) {
//         const like = commentLikes[i];

//         if (like?.id === deletedCommentLikeId) {
//           comment!.likesCount = comment?.likesCount
//             ? comment.likesCount - 1
//             : 0;
//           comment!._version = newCommentVersion;
//           commentLikes.splice(i, 1);
//           return;
//         }
//       }

//       const replies = comment?.replies?.items ?? [];

//       for (const reply of replies) {
//         const replyLikes = reply?.likes?.items ?? [];

//         for (let j = 0; j < replyLikes.length; j++) {
//           const like = replyLikes[j];

//           if (like?.id === deletedCommentLikeId) {
//             reply!.likesCount = reply?.likesCount ? reply.likesCount - 1 : 0;
//             reply!._version = newCommentVersion;
//             replyLikes.splice(j, 1);
//             return;
//           }
//         }
//       }
//     }
//   });
