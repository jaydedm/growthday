'use client';

import { CommentType } from '@/__generated__/API';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import compact from 'lodash-es/compact';
import { HTMLAttributes } from 'react';
import Avatar from '@mui/material/Avatar';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useS3Images } from '@/hooks/use-s3-images';
import { useLingui } from '@lingui/react';
import { useOnCreateCommentSubscription } from '../../api/comments/create';
import { useOnDeleteCommentSubscription } from '../../api/comments/delete';
import {
  CommentSelectionSetResponse,
  useListComments
} from '../../api/comments/read';
import { useOnUpdateCommentSubscription } from '../../api/comments/update';
import { EntityComment } from './entity-comment';
import { EntityCommentsEditor } from './entity-comment-editor';
import EntityCommentSkeleton from './entity-comment-skeleton';
import { Button } from '@mui/material';

export type EntityCommentsProps = {
  parentId: CommentSelectionSetResponse['parentId'];
  parentType: CommentSelectionSetResponse['parentType'];
  commentContainerStyles?: HTMLAttributes<HTMLDivElement>['style'];
  openBackDrop?: () => void;
  showMoreComments?: boolean;
  displayFirstComment?: boolean;
  hideEditor?: boolean;
};

export function EntityComments({
  parentId,
  commentContainerStyles = {},
  parentType,
  openBackDrop,
  showMoreComments = true,
  displayFirstComment = false,
  hideEditor = false,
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

  const { i18n } = useLingui();
  const { data: profile } = useGetCurrentUserProfile();
  const [{ data: image }] = useS3Images(profile?.profileImage?.s3Key);
  const src = image?.url.href;

  const EditorComponent = (
    <Box sx={{ display: 'flex', width: "100%", padding: '0 4px' }}>
      {displayFirstComment && (
        <Avatar
          alt={
            profile?.displayName ??
            i18n.t({
              id: 'app-header.profile-picture',
              message: 'Profile picture'
            })
          }
          src={src}
          sx={{
            width: 36,
            height: 36,
            mr: '0.5rem',
            display: { xs: 'none', md: 'flex' },
          }}
        />
      )}
      <EntityCommentsEditor
        commentParentType={parentType}
        parentId={parentId}
        mode="CREATE"
      />
    </Box>
  );

  return (
    <Box sx={{ position: 'relative' }}>
      {showMoreComments && !hideEditor && (EditorComponent)}
      <Stack
        direction="column"
        sx={{ marginTop: '8px', ...commentContainerStyles }}
      >
        {isLoading && <EntityCommentSkeleton />}

        {displayFirstComment && !showMoreComments && !!comments?.length && (
          <>
            <EntityComment key={comments[0].id} comment={comments[0]} />
            <Box sx={{ display: 'flex', width: "100%", justifyContent: 'center', }}>
              <Button sx={{ borderColor: 'transparent', color: 'text.primary', mb: '4px' }} onClick={openBackDrop} variant="text">Show More Comments</Button>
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
      {displayFirstComment && !showMoreComments && !hideEditor && (EditorComponent)}
    </Box >
  );
}
