// 'use client';

// import { authStore } from '@/stores/auth-store';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { createQueryKey } from '@/utils/create-query-key';
// import {
//   InfiniteData,
//   useMutation,
//   useQueryClient,
// } from '@tanstack/react-query';
// import dottie from 'dottie';
// import { produce } from 'immer';
// import { useEffect } from 'react';
// import { v4 } from 'uuid';
// import {
//   ListComments,
//   ListCommentsQuery,
// } from '../../graphql/queries/list-comments.generated';
// import { OnCreateComment } from '../../graphql/subscriptions/on-create-comment.generated';
// import { ListCommentItem } from '../../types';
// import {
//   CreateComment,
//   CreateCommentMutationVariables,
// } from '../../graphql/mutations/create-comment.generated';

// type QueryDataType = InfiniteData<ListCommentsQuery, unknown> | undefined;

// export function useCreateCommentMutation(
//   entityId: string,
//   userProfileOwner: string
// ) {
//   const queryClient = useQueryClient();
//   const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });
//   const graphqlClient = useGraphqlClient();

//   return useMutation({
//     async mutationFn(variables: CreateCommentMutationVariables) {
//       const response = await graphqlClient.graphql({
//         query: CreateComment,
//         variables: {
//           input: { entityId, owner: userProfileOwner, ...variables.input },
//         },
//       });
//       if (response.errors?.length) {
//         throw response.errors;
//       }
//       return response.data;
//     },
//     onMutate: (variables) => {
//       const previousCommentData =
//         queryClient.getQueryData<QueryDataType>(queryKey);

//       const newComment: ListCommentItem = {
//         entityId,
//         owner: userProfileOwner,
//         ...variables.input!,
//         id: v4(),
//         createdAt: new Date().toISOString(),
//         _version: (variables.input?._version ?? 0) + 1,
//       };

//       const newComments = getNewComments(
//         previousCommentData?.pages[0],
//         newComment
//       );

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: previousCommentData?.pageParams!,
//         pages: [newComments].concat(previousCommentData?.pages.slice(1) || []),
//       });

//       return { previousCommentData };
//     },
//     onError: (error, newComment, context) => {
//       console.error('Error creating comment: ', error, newComment);
//       queryClient.setQueryData<QueryDataType>(
//         queryKey,
//         context?.previousCommentData
//       );
//     },
//     onSuccess: (data, _, context) => {
//       const newMediaComment = data.comment;

//       if (!newMediaComment) return;

//       const newComments = getNewComments(
//         context.previousCommentData?.pages[0],
//         newMediaComment
//       );

//       queryClient.setQueryData<QueryDataType>(queryKey, {
//         pageParams: context.previousCommentData?.pageParams!,
//         pages: [newComments].concat(
//           context.previousCommentData?.pages.slice(1) || []
//         ),
//       });
//     },
//   });
// }

// export function useOnCreateCommentSubscription(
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
//         query: OnCreateComment,
//         variables: { entityId, userProfileOwner },
//       })
//       .subscribe({
//         next: ({ data }) => {
//           const newMediaComment = data.comment;
//           if (!newMediaComment) return;
//           // if current user is author then cache is
//           // updated via useCreateMediaCommentMutation
//           if (newMediaComment.author?.owner === authStore.get.user()?.userId)
//             return;

//           const previousCommentData =
//             queryClient.getQueryData<QueryDataType>(queryKey);

//           const newComments = getNewComments(
//             previousCommentData?.pages[0],
//             newMediaComment
//           );

//           queryClient.setQueryData<QueryDataType>(queryKey, {
//             pageParams: previousCommentData?.pageParams!,
//             pages: [newComments].concat(
//               previousCommentData?.pages.slice(1) || []
//             ),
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

// const getNewComments = (
//   previousComments: ListCommentsQuery | undefined,
//   newComment: ListCommentItem
// ) =>
//   produce(previousComments ?? {}, (previousComments) => {
//     dottie.set(
//       previousComments,
//       'comments.items',
//       previousComments?.comments?.items ?? []
//     );

//     if (newComment?.commentRepliesId) {
//       previousComments?.comments?.items.forEach((comment) => {
//         if (comment?.id === newComment.commentRepliesId) {
//           dottie.set(comment!, 'replies.items', comment?.replies?.items ?? []);
//           comment?.replies?.items.unshift(newComment);
//         }
//       });
//     } else {
//       previousComments.comments?.items.unshift(newComment);
//     }
//   });
