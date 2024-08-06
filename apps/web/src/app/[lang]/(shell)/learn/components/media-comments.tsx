'use client';

import compact from 'lodash-es/compact';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { CommentsEditor } from './media-comment-editor';
import { MediaComment } from './media-comment';
import { InfiniteLoader } from '@/components/infinite-loader';
import Loading from '../loading';
import {
  CommentSelectionSetResponse,
  useListComments
} from '@/app/[lang]/(shell)/learn/api/comments/read';
import { useOnUpdateCommentSubscription } from '@/app/[lang]/(shell)/learn/api/comments/update';
import { useOnCreateCommentSubscription } from '@/app/[lang]/(shell)/learn/api/comments/create';
import { useOnDeleteCommentSubscription } from '@/app/[lang]/(shell)/learn/api/comments/delete';
import { CommentType } from '@/__generated__/API';
import { HTMLAttributes } from 'react';
import Skeleton from '@mui/material/Skeleton';
import { MediaCommentSkeleton } from '@/app/[lang]/(shell)/learn/components/media-comment-skeleton';

export type MediaCommentsProps = {
  parentId: CommentSelectionSetResponse['parentId'];
  parentType: CommentSelectionSetResponse['parentType'];
  commentContainerStyles?: HTMLAttributes<HTMLDivElement>['style'];
};

export default function MediaComments({
  parentId,
  commentContainerStyles = {},
  parentType
}: MediaCommentsProps) {
  // List the direct children comments under given entity
  const {
    data: comments,
    hasNextPage,
    fetchNextPage,
    isLoading,
    isFetchingNextPage
  } = useListComments({ parentId: parentId, type: CommentType.COMMENT });

  // Listen to create, delete and update for comments
  useOnUpdateCommentSubscription(parentId);
  useOnCreateCommentSubscription(parentId);
  useOnDeleteCommentSubscription(parentId);

  return (
    <Box sx={{ position: 'relative' }}>
      <CommentsEditor
        commentParentType={parentType}
        parentId={parentId}
        mode="CREATE"
      />

      <Stack
        direction="column"
        sx={{ marginTop: '8px', ...commentContainerStyles }}
      >
        {isLoading && <MediaCommentSkeleton />}

        {!!comments?.length && (
          <>
            {compact(comments).map((comment) => (
              <MediaComment key={comment.id} comment={comment} />
            ))}

            <InfiniteLoader
              py={8}
              hasMore={hasNextPage}
              loadMore={fetchNextPage}
              isLoading={isLoading || isFetchingNextPage}
            >
              <Loading />
            </InfiniteLoader>
          </>
        )}
      </Stack>
    </Box>
  );
}
