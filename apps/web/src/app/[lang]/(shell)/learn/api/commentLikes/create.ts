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
// import { CreateCommentLike } from '../../graphql/mutations/create-comment-like.generated';
// import { produce } from 'immer';
// import dottie from 'dottie';
// import { v4 } from 'uuid';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { MutateCommentLikeCount } from '../../graphql/mutations/mutate-comment-like-count.generated';

// type QueryDataType = InfiniteData<ListCommentsQuery, unknown> | undefined;

// export function useCreateCommentLikeMutation(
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
//       userProfileOwner: string;
//       _version: number;
//       currentCommentLikes?: number | null;
//     }) => {
//       const newLikesCount = (variables.currentCommentLikes ?? 0) + 1;

//       const commentData = await graphqlClient.graphql({
//         query: MutateCommentLikeCount,
//         variables: {
//           input: {
//             id: variables.commentId,
//             likesCount: newLikesCount,
//             _version: variables._version,
//           },
//           currentCommentLikes: variables.currentCommentLikes ?? 0,
//         },
//       });

//       if (!commentData?.data?.updatedComment) {
//         throw new Error(
//           `Failed to increment comment like count on comment ${variables.commentId}`
//         );
//       }

//       const likesData = await graphqlClient.graphql({
//         query: CreateCommentLike,
//         variables: {
//           input: {
//             commentId: variables.commentId,
//             userProfileOwner: variables.userProfileOwner,
//           },
//         },
//       });

//       if (!likesData?.data?.createCommentLike) {
//         throw new Error(
//           `Failed to create comment like on comment ${variables.commentId}`
//         );
//       }

//       return {
//         newCommentLikeCount: newLikesCount,
//         newCommentLikeId: likesData.data.createCommentLike.id,
//         newCommentVersion: (variables._version ?? 0) + 1,
//       };
//     },

//     onMutate: (variables) => {
//       const previousCommentData =
//         queryClient.getQueryData<QueryDataType>(queryKey);

//       const newCommentLike = {
//         id: v4(),
//         userProfileOwner: variables.userProfileOwner,
//         commentId: variables.commentId,
//         _version: 2,
//       };

//       const comments = getNewCommentLikes(
//         previousCommentData?.pages[0],
//         newCommentLike,
//         (variables.currentCommentLikes ?? 0) + 1,
//         (variables._version ?? 0) + 1
//       );

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: previousCommentData?.pageParams!,
//         pages: [comments].concat(previousCommentData?.pages.slice(1) ?? []),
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
//     onSuccess: (data, variables, context) => {
//       if (!data?.newCommentLikeCount || !data.newCommentLikeId) return;

//       const newCommentLike = {
//         id: data.newCommentLikeId,
//         userProfileOwner: variables.userProfileOwner,
//         commentId: variables.commentId,
//         _version: variables._version,
//       };

//       const comments = getNewCommentLikes(
//         context.previousCommentData?.pages[0],
//         newCommentLike,
//         data.newCommentLikeCount,
//         data.newCommentVersion
//       );

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: context.previousCommentData?.pageParams!,
//         pages: [comments].concat(
//           context.previousCommentData?.pages.slice(1) ?? []
//         ),
//       });
//     },
//   });
// }

// const getNewCommentLikes = (
//   previousComments: ListCommentsQuery | undefined,
//   newCommentLike: {
//     id: string;
//     commentId: string;
//     userProfileOwner: string;
//     _version: number;
//   },
//   newCommentLikeCount: number,
//   newCommentVersion: number
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     dottie.set(
//       previousComments,
//       'comments.items',
//       previousComments.comments?.items ?? []
//     );
//     const parentComments = previousComments.comments?.items!;

//     for (const comment of parentComments) {
//       if (comment?.id === newCommentLike.commentId) {
//         dottie.set(comment, 'likes.items', comment.likes?.items ?? [], {
//           force: true,
//         });
//         comment.likes?.items.push(newCommentLike);
//         comment.likesCount = newCommentLikeCount;
//         comment._version = newCommentVersion;
//         return;
//       }

//       dottie.set(comment ?? {}, 'replies.items', comment?.replies?.items ?? []);

//       const replies = comment!.replies!.items;

//       for (const reply of replies) {
//         if (reply?.id === newCommentLike.commentId) {
//           dottie.set(reply, 'likes.items', reply.likes?.items ?? [], {
//             force: true,
//           });
//           reply.likes?.items.push(newCommentLike);
//           reply.likesCount = newCommentLikeCount;
//           reply._version = newCommentVersion;
//           return;
//         }
//       }
//     }
//   });
