'use client';

import { CommentType } from '@/__generated__/API';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import compact from 'lodash-es/compact';
import { HTMLAttributes } from 'react';
import { useOnCreateCommentSubscription } from '../../api/comments/create';
import { useOnDeleteCommentSubscription } from '../../api/comments/delete';
import {
  CommentSelectionSetResponse,
  useListComments
} from '../../api/comments/read';
import { useOnUpdateCommentSubscription } from '../../api/comments/update';
import { EntityComment } from './entity-comment';
import { EntityCommentsEditor } from './entity-comment-editor';
import { EntityCommentSkeleton } from './entity-comment-skeleton';

export type EntityCommentsProps = {
  parentId: CommentSelectionSetResponse['parentId'];
  parentType: CommentSelectionSetResponse['parentType'];
  commentContainerStyles?: HTMLAttributes<HTMLDivElement>['style'];
};

export function EntityComments({
  parentId,
  commentContainerStyles = {},
  parentType
}: EntityCommentsProps) {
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
      <EntityCommentsEditor
        commentParentType={parentType}
        parentId={parentId}
        mode="CREATE"
      />

      <Stack
        direction="column"
        sx={{ marginTop: '8px', ...commentContainerStyles }}
      >
        {isLoading && <EntityCommentSkeleton />}

        {!!comments?.length && (
          <>
            {compact(comments).map((comment) => (
              <EntityComment key={comment.id} comment={comment} />
            ))}

            <InfiniteLoader
              py={8}
              hasMore={hasNextPage}
              loadMore={fetchNextPage}
              isLoading={isLoading || isFetchingNextPage}
            >
              <Loading fill />
            </InfiniteLoader>
          </>
        )}
      </Stack>
    </Box>
  );
}
