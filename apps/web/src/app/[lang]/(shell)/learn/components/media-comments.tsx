// 'use client';

// import compact from 'lodash-es/compact';
// import Box from '@mui/material/Box';
// import Stack from '@mui/material/Stack';
// import 'react-quill/dist/quill.snow.css';
// import { useOnCreateCommentSubscription } from '../api/comments/create';
// import { useOnUpdateCommentSubscription } from '../api/comments/update';
// import { useOnDeleteCommentSubscription } from '../api/comments/delete';
// import { CommentsEditor } from './media-comment-editor';
// import { MediaComment } from './media-comment';
// import { authStore } from '@/stores/auth-store';
// import { useGraphqlClient } from '@/utils/amplify-utils-client';
// import { ListComments } from '../graphql/queries/list-comments.generated';
// import { useInfiniteQuery } from '@tanstack/react-query';
// import { InfiniteLoader } from '@/components/infinite-loader';
// import Loading from '../loading';
// import { createQueryKey } from '@/utils/create-query-key';

// export default function MediaComments({
//   entityId,
//   commentContainerStyles = {},
// }: {
//   entityId: string;
//   commentContainerStyles?: Record<string, string | number>;
// }) {
//   const userProfileOwner = authStore.useTracked.userId();
//   const graphqlClient = useGraphqlClient();

//   useOnCreateCommentSubscription(entityId, userProfileOwner);
//   useOnUpdateCommentSubscription(entityId, userProfileOwner);
//   useOnDeleteCommentSubscription(entityId, userProfileOwner);

//   const queryKey = createQueryKey(ListComments, { entityId, userProfileOwner });

//   const {
//     data: comments,
//     hasNextPage,
//     fetchNextPage,
//     isLoading,
//     isFetchingNextPage,
//   } = useInfiniteQuery({
//     initialPageParam: undefined,
//     queryKey,
//     queryFn: async ({ pageParam }) => {
//       const response = await graphqlClient.graphql({
//         query: ListComments,
//         variables: {
//           entityId,
//           userProfileOwner,
//           nextToken: pageParam,
//         },
//       });

//       if (response.errors?.length) {
//         throw response.errors;
//       }

//       return response.data;
//     },
//     select: (infiniteData) =>
//       compact(
//         infiniteData.pages.map((page) => page?.comments?.items ?? []).flat(1)
//       ),
//     getNextPageParam: (lastPage, pages) => {
//       return (lastPage as any).comments.nextToken;
//     },
//   });

//   return (
//     <Box sx={{ p: 2 }}>
//       <CommentsEditor entityId={entityId} mode="CREATE" />

//       <Stack
//         direction="column"
//         sx={{ marginTop: '8px', ...commentContainerStyles }}
//       >
//         {!comments && <Loading />}

//         {!!comments?.length && (
//           <>
//             {compact(comments).map((comment) => (
//               <MediaComment
//                 key={comment.id}
//                 entityId={entityId}
//                 comment={comment}
//               />
//             ))}

//             <InfiniteLoader
//               py={8}
//               hasMore={hasNextPage}
//               loadMore={fetchNextPage}
//               isLoading={isLoading || isFetchingNextPage}
//             >
//               <Loading />
//             </InfiniteLoader>
//           </>
//         )}
//       </Stack>
//     </Box>
//   );
// }
