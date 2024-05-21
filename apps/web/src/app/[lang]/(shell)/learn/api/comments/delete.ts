// 'use client';

// import { produce } from 'immer';
// import { authStore } from '@/stores/auth-store';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { createQueryKey } from '@/utils/create-query-key';
// import {
//   InfiniteData,
//   useMutation,
//   useQueryClient,
// } from '@tanstack/react-query';
// import dottie from 'dottie';
// import { useEffect } from 'react';

// import {
//   ListComments,
//   ListCommentsQuery,
// } from '../../graphql/queries/list-comments.generated';
// import { OnDeleteComment } from '../../graphql/subscriptions/on-delete-comment.generated';
// import {
//   DeleteComment,
//   DeleteCommentMutationVariables,
// } from '../../graphql/mutations/delete-comment.generated';

// type QueryDataType = InfiniteData<ListCommentsQuery, unknown> | undefined;

// export function useDeleteCommentMutation(
//   entityId: string,
//   userProfileOwner: string
// ) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });
//   const graphqlClient = useGraphqlClient();

//   return useMutation({
//     async mutationFn(variables: DeleteCommentMutationVariables) {
//       const response = await graphqlClient.graphql({
//         query: DeleteComment,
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

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: previousCommentData?.pageParams!,
//         pages: previousCommentData?.pages.map((page) =>
//           getFreshComments(page, variables.input?.id)
//         )!,
//       });

//       return { previousCommentData };
//     },
//     onError: (error, updatedComment, context) => {
//       console.error('Error deleting record: ', error, updatedComment);
//       queryClient.setQueryData<QueryDataType>(
//         queryKey,
//         context?.previousCommentData
//       );
//     },
//   });
// }

// export function useOnDeleteCommentSubscription(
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
//         query: OnDeleteComment,
//         variables: { entityId },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const deletedComment = data.comment;
//           if (!deletedComment) return;
//           // if current user is author then cache is
//           // updated via useDeleteCommentMutation
//           if (deletedComment.author?.owner === authStore.get.user()?.userId)
//             return;

//           const previousCommentData =
//             queryClient.getQueryData<QueryDataType>(queryKey);

//           queryClient.setQueryData<QueryDataType>(queryKey, {
//             pageParams: previousCommentData?.pageParams!,
//             pages: previousCommentData?.pages.map((page) =>
//               getFreshComments(page, deletedComment.id)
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
//   }, [graphqlClient, entityId, queryClient, queryKey]);
// }

// const getFreshComments = (
//   previousComments: ListCommentsQuery | undefined,
//   deletedCommentId?: string
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     // set object structure if not exists
//     dottie.set(
//       previousComments,
//       'comments.items',
//       previousComments?.comments?.items ?? []
//     );

//     const parentComments = previousComments.comments?.items ?? [];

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
