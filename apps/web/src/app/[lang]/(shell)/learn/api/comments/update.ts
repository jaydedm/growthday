// 'use client';

// import { ListCommentItem } from '@/app/[lang]/(shell)/learn/types';
// import { produce } from 'immer';
// import { createQueryKey } from '@/utils/create-query-key';
// import {
//   InfiniteData,
//   useMutation,
//   useQueryClient,
// } from '@tanstack/react-query';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import dottie from 'dottie';
// import { useEffect } from 'react';
// import {
//   ListComments,
//   ListCommentsQuery,
// } from '../../graphql/queries/list-comments.generated';
// import { OnUpdateComment } from '../../graphql/subscriptions/on-update-comment.generated';
// import {
//   UpdateComment,
//   UpdateCommentMutationVariables,
// } from '../../graphql/mutations/update-comment.generated';

// type QueryDataType = InfiniteData<ListCommentsQuery, unknown> | undefined;

// export function useUpdateCommentMutation(
//   entityId: string,
//   userProfileOwner: string
// ) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });
//   const graphqlClient = useGraphqlClient();

//   return useMutation({
//     async mutationFn(variables: UpdateCommentMutationVariables) {
//       const response = await graphqlClient.graphql({
//         query: UpdateComment,
//         variables,
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     onMutate: async (variables) => {
//       await queryClient.cancelQueries({ queryKey });
//       const previousCommentData =
//         queryClient.getQueryData<QueryDataType>(queryKey);

//       const updatedComment = {
//         ...variables.input!,
//         _version: (variables.input?._version ?? 0) + 1,
//       };

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: previousCommentData?.pageParams!,
//         pages: previousCommentData?.pages.map((page) =>
//           getUpdatedComments(page, updatedComment as ListCommentItem)
//         )!,
//       });

//       return { previousCommentData };
//     },
//     onError: (error, previousComment, context) => {
//       console.error('Error updating record: ', error, previousComment);
//       queryClient.setQueryData<QueryDataType>(
//         queryKey,
//         context?.previousCommentData
//       );
//     },
//   });
// }

// export function useOnUpdateCommentSubscription(
//   entityId: string,
//   userProfileOwner: string
// ) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });
//   const graphqlClient = useGraphqlClient();

//   useEffect(() => {
//     if (!graphqlClient || !entityId) return;

//     const subscription = graphqlClient
//       .graphql({
//         query: OnUpdateComment,
//         variables: { entityId, userProfileOwner },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const updatedComment = data.comment;
//           if (!updatedComment) return;

//           const previousCommentData =
//             queryClient.getQueryData<QueryDataType>(queryKey);

//           queryClient.setQueryData<QueryDataType>(queryKey, {
//             pageParams: previousCommentData?.pageParams!,
//             pages: previousCommentData?.pages.map((page) =>
//               getUpdatedComments(page, updatedComment)
//             )!,
//           });
//         },
//         error: (error) => {
//           console.error(error);
//         },
//       });

//     return () => {
//       subscription.unsubscribe();
//     };
//   }, [graphqlClient, entityId, queryClient, queryKey, userProfileOwner]);
// }

// const getUpdatedComments = (
//   previousComments: ListCommentsQuery | undefined,
//   updatedComment: ListCommentItem
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     dottie.set(
//       previousComments,
//       'comments.items',
//       previousComments?.comments?.items ?? []
//     );

//     previousComments.comments?.items.forEach((comment) => {
//       if (comment && updatedComment?.commentRepliesId) {
//         comment.replies?.items?.forEach((reply) => {
//           if (reply && reply.id === updatedComment.id) {
//             reply.content = updatedComment.content;
//             reply.likesCount = updatedComment.likesCount;
//             reply._version = updatedComment._version;
//           }
//         });
//       } else {
//         if (comment && comment.id === updatedComment?.id) {
//           comment.content = updatedComment.content;
//           comment.likesCount = updatedComment.likesCount;
//           comment._version = updatedComment._version;
//         }
//       }
//     });
//   });
