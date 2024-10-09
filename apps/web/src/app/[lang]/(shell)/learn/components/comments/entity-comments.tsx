'use client';

import { ReactNode } from 'react';
import { CommentType } from '@/__generated__/API';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import compact from 'lodash-es/compact';
import { HTMLAttributes } from 'react';
import { Trans } from '@lingui/macro';
import { useOnCreateCommentSubscription } from '../../api/comments/create';
import { useOnDeleteCommentSubscription } from '../../api/comments/delete';
import {
  CommentSelectionSetResponse,
  useListComments
} from '../../api/comments/read';
import { useOnUpdateCommentSubscription } from '../../api/comments/update';
import { EntityComment } from './entity-comment';
import EntityCommentSkeleton from './entity-comment-skeleton';
import { Button } from '@mui/material';

export type EntityCommentsProps = {
  parentId: CommentSelectionSetResponse['parentId'];
  commentContainerStyles?: HTMLAttributes<HTMLDivElement>['style'];
  openBackDrop?: () => void;
  showMoreComments?: boolean;
  displayFirstComment?: boolean;
  children?: ReactNode;
  afterChildren?: ReactNode;
};

export function EntityComments({
  parentId,
  commentContainerStyles = {},
  openBackDrop,
  showMoreComments = true,
  displayFirstComment = false,
  children,
}: EntityCommentsProps) {
  // List the direct children comments under given entity
  const {
    data: comments,
    hasNextPage,
    fetchNextPage,
    isLoading,
    isFetchingNextPage
  } = useListComments({ parentId: parentId, type: CommentType.COMMENT }, displayFirstComment);

  // Listen to create, delete and update for comments
  useOnUpdateCommentSubscription(parentId);
  useOnCreateCommentSubscription(parentId);
  useOnDeleteCommentSubscription(parentId);

  return (
    <Box sx={{ position: 'relative' }}>
      {showMoreComments ? <>{children}</> : undefined}

      <Stack
        direction="column"
        sx={{ marginTop: '8px', ...commentContainerStyles }}
      >
        {isLoading && <EntityCommentSkeleton />}

        {displayFirstComment && !showMoreComments && !!comments?.length && (
          <>
            <EntityComment key={comments[0].id} comment={comments[0]} />
            <Box sx={{ display: 'flex', width: "100%", justifyContent: 'center', }}>
              <Button sx={{ borderColor: 'transparent', color: 'text.primary', mb: '4px' }} onClick={openBackDrop} variant="text">
                <Trans id="learn.showMoreComments">Show More Comments</Trans>
              </Button>
            </Box>
          </>
        )}


        {!!comments?.length && showMoreComments && (
          <>
            {compact(comments).map((comment) => (
              <EntityComment key={comment.id} comment={comment} />
            ))}
            <>

            </>
            <InfiniteLoader
              my={8}
              hasMore={hasNextPage}
              loadMore={fetchNextPage}
              isLoading={isLoading || isFetchingNextPage}
            >
              <Loading fill />
            </InfiniteLoader>
          </>
        )}
      </Stack>
      {displayFirstComment && !showMoreComments && (children)}
    </Box >
  );
}
