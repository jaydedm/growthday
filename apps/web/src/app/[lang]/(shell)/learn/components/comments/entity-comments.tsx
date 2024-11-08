'use client';

import { CommentType } from '@/__generated__/API';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import { Trans } from '@lingui/macro';
import { Button } from '@mui/material';
import Stack from '@mui/material/Stack';
import { ReactNode } from 'react';
import { useOnCreateCommentSubscription } from '../../api/comments/create';
import { useOnDeleteCommentSubscription } from '../../api/comments/delete';
import {
  CommentSelectionSetResponse,
  useListComments
} from '../../api/comments/read';
import { useOnUpdateCommentSubscription } from '../../api/comments/update';
import { EntityComment } from './entity-comment';
import EntityCommentSkeleton from './entity-comment-skeleton';

export type EntityCommentsProps = {
  threadId: CommentSelectionSetResponse['threadId'];
  parentId: CommentSelectionSetResponse['parentId'];
  parentType: CommentSelectionSetResponse['parentType'];
  children?: ReactNode;
  onShowMore?: () => void;
  displayTopComments?: boolean;
  enableImageUpload?: boolean;
};

const filterReplies = (comment: CommentSelectionSetResponse) =>
  comment.type === CommentType.REPLY;

export function EntityComments({
  threadId,
  parentId,
  parentType,
  onShowMore,
  displayTopComments,
  children,
  enableImageUpload
}: EntityCommentsProps) {
  // List the direct children comments under given entity
  const {
    data: comments,
    hasNextPage,
    fetchNextPage,
    isLoading,
    isFetchingNextPage,
    refetch
  } = useListComments(
    {
      threadId,
      parentId,
      type: CommentType.COMMENT
    },
    displayTopComments ? 1 : undefined
  );

  // Listen to create, delete and update for comments
  useOnCreateCommentSubscription(
    threadId,
    displayTopComments ? { filter: filterReplies } : {}
  );
  useOnUpdateCommentSubscription(threadId);
  useOnDeleteCommentSubscription(threadId);

  const handleShowMore = () => {
    refetch();
    onShowMore?.();
  };

  return (
    <Stack
      direction={displayTopComments ? 'column-reverse' : 'column'}
      position="relative"
    >
      {children}
      <Stack direction="column">
        {isLoading && <EntityCommentSkeleton />}

        {comments?.map((comment) => (
          <EntityComment
            key={comment.id}
            comment={comment}
            enableImageUpload={enableImageUpload}
          />
        ))}

        {displayTopComments ? (
          !!comments?.length &&
          onShowMore && (
            <Stack justifyContent="center">
              <Button color="inherit" onClick={handleShowMore} variant="text">
                <Trans id="dashboard.show-more-comments">
                  Show More Comments
                </Trans>
              </Button>
            </Stack>
          )
        ) : (
          <InfiniteLoader
            my={8}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
            isLoading={isLoading || isFetchingNextPage}
          >
            <Loading fill />
          </InfiniteLoader>
        )}
      </Stack>
    </Stack>
  );
}
