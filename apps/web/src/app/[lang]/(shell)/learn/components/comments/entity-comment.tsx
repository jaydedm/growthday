'use client';

import { CdnImage, CommentType } from '@/__generated__/API';
import { CdnImageUploadList } from '@/components/cdn-image-upload/cdn-image-upload-list';
import ProfileAvatar from '@/components/profile/profile-avatar';
import { ReadMore } from '@/components/read-more';
import { TimeAgo } from '@/components/time-ago';
import { RenderHTML } from '@/libs/editor/html';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Plural, Trans } from '@lingui/macro';
import { FavoriteBorderOutlined, FavoriteOutlined } from '@mui/icons-material';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { styled, Theme } from '@mui/material/styles';
import dayjs from 'dayjs';
import { compact } from 'lodash-es';
import { useCallback, useMemo, useState } from 'react';
import { DeleteDialog } from '../../../components/delete-dialog';
import { useGetCurrentUserProfile } from '../../../profile/api/user-profile/read/client';
import { useCreateCommentLike } from '../../api/comment-likes/create';
import { useDeleteCommentLike } from '../../api/comment-likes/delete';
import { useGetUserCommentLike } from '../../api/comment-likes/read';
import { useDeleteCommentMutation } from '../../api/comments/delete';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { formatLongDisplayName } from '../event-chat/chat-feed-components/chat-message';
import {
  CHPCBadge,
  GrowthDayBadge,
  UltraBadge
} from '../event-chat/chat-feed-components/virtuoso-message-list-components';
import { Author } from '../event-chat/types';
import { EntityCommentAddReply } from './entity-comment-add-reply';
import { EntityCommentReplies } from './entity-comment-replies';
import { EntityCommentUpdate } from './entity-comment-update';
import { isUserAdminOrContentModerator } from '../event-chat/event-chat-helpers';

export type EntityCommentProps = {
  comment: CommentSelectionSetResponse;
  enableImageUpload?: boolean;
};

const CommentContainer = styled(Box)(({ theme }: { theme: Theme }) => ({
  width: '100%',
  backgroundColor: theme.palette.background.default,
  padding: '0.6rem',
  borderRadius: '0.5rem',
  fontSize: '0.9rem',
  backgroundImage: theme.overlays[1],
  '& p': {
    margin: 0
  }
}));

const StyledAvatarContainer = styled(Box, {
  shouldForwardProp: (propName) => propName !== 'isSecondary'
})<{ isSecondary: boolean }>(({ theme, isSecondary = false }) => ({
  ...(isSecondary
    ? {
        [theme.breakpoints.down('sm')]: {
          display: 'none'
        }
      }
    : {})
}));

export function EntityComment({
  comment,
  enableImageUpload
}: EntityCommentProps) {
  const authStore = useAuthStore();
  const userProfileId = authStore.useTracked.userId();
  const { data: currentUserProfile } = useGetCurrentUserProfile();
  const isOwner = useMemo(
    () =>
      !!userProfileId &&
      currentUserProfile?.publicProfileId === comment?.author?.publicProfileId,
    [userProfileId, currentUserProfile, comment?.author?.publicProfileId]
  );
  const isAdminOrModerator = isUserAdminOrContentModerator(
    authStore.useTracked.user()
  );
  const isLoggedIn = !!userProfileId;

  const [editMode, setEditMode] = useState(false);
  const [replyMode, setReplyMode] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const closeEditMode = useCallback(() => setEditMode(false), []);
  const closeReplyMode = useCallback(() => setReplyMode(false), []);
  const toggleReplyMode = useCallback(() => setReplyMode((prev) => !prev), []);

  const { mutate: deleteCommentMutation } = useDeleteCommentMutation();
  const { data: commentLike } = useGetUserCommentLike(comment.id ?? '');
  const { mutate: createLike, isPending: creatingCommentLike } =
    useCreateCommentLike();
  const { mutate: deleteLike, isPending: deletingCommentLike } =
    useDeleteCommentLike();

  const handleLikeToggle = useCallback(async () => {
    const action = commentLike ? 'unlike-button' : 'like-button';
    analytics.track('Click', {
      element_id: action,
      parent_id: comment.id,
      type: 'BUTTON'
    });

    if (commentLike) {
      deleteLike({
        id: commentLike.id,
        threadId: comment.threadId,
        commentId: comment.id ?? '',
        likesCount: comment.likesCount,
        parentId: comment.parentId,
        type: comment.type
      });
    } else {
      createLike({
        commentId: comment.id ?? '',
        threadId: comment.threadId,
        likesCount: comment.likesCount,
        parentId: comment.parentId,
        type: comment.type
      });
    }
  }, [comment, commentLike, createLike, deleteLike]);

  const handleDeleteComment = useCallback(() => {
    deleteCommentMutation({ comment });
    setDeleteDialogOpen(false);
  }, [deleteCommentMutation, comment]);

  const messageDisplayName = formatLongDisplayName(comment?.author as Author);

  const enableEditMode = useCallback(() => {
    if (!isOwner) return;
    if (replyMode) setReplyMode(false);
    setEditMode(true);
  }, [isOwner, replyMode]);

  const LIKES_COUNT = comment?.likesCount ?? 0;
  return (
    <Box
      key={comment.id}
      sx={{
        padding: '0 4px',
        borderRadius: '10px',
        display: 'flex',
        gap: 1
      }}
    >
      <StyledAvatarContainer isSecondary={editMode}>
        <ProfileAvatar
          displayName={comment.author?.displayName}
          profileImage={comment.author?.profileImage}
          size={36}
          sx={{ mx: 0 }}
        />
      </StyledAvatarContainer>
      <Box sx={{ width: '100%' }}>
        {!editMode ? (
          <>
            <CommentContainer>
              <Typography
                variant="h4"
                sx={{ fontSize: '1rem', fontWeight: '600' }}
              >
                {messageDisplayName}
                {[
                  comment?.author?.badges?.growthday && (
                    <GrowthDayBadge key="growthday" />
                  ),
                  comment?.author?.badges?.ultra && <UltraBadge key="ultra" />,
                  comment?.author?.badges?.chpc && <CHPCBadge key="chpc" />
                ]
                  .filter(Boolean)
                  .map((Badge, index) => (
                    <span
                      key={index}
                      style={{ marginLeft: index === 0 ? 4 : 2 }}
                    >
                      {Badge}
                    </span>
                  ))}
              </Typography>
              {!!comment.images?.length && (
                <Box my={2}>
                  <CdnImageUploadList
                    partitionId={`comments-${dayjs.tz().format('YYYY-MM')}`}
                    value={compact(comment.images as CdnImage[])}
                    preserveRatio
                  />
                </Box>
              )}
              <ReadMore lines={3}>
                <RenderHTML>{comment.content}</RenderHTML>
              </ReadMore>
            </CommentContainer>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                aria-label={!commentLike ? 'Like comment' : 'Unlike comment'}
                sx={{ padding: '0 8px' }}
                onClick={handleLikeToggle}
                disabled={
                  !isLoggedIn || creatingCommentLike || deletingCommentLike
                }
              >
                {commentLike ? (
                  <FavoriteOutlined
                    sx={{
                      width: '1rem',
                      height: '1rem'
                    }}
                    color="secondary"
                    fontSize="small"
                  />
                ) : (
                  <FavoriteBorderOutlined
                    sx={{
                      width: '1rem',
                      height: '1rem'
                    }}
                    color="secondary"
                    fontSize="small"
                  />
                )}
              </IconButton>
              <Typography
                data-testid={'comment-likes-count'}
                variant="body1"
                sx={{
                  fontSize: '0.75rem',
                  marginRight: '4px'
                }}
              >
                {LIKES_COUNT ? (
                  <Plural
                    id="dashboard.likeCount"
                    value={LIKES_COUNT}
                    one="# Like"
                    other="# Likes"
                  />
                ) : (
                  0
                )}
              </Typography>
              {comment.type !== CommentType.REPLY && (
                <Link
                  color="text.primary"
                  sx={{
                    fontSize: '0.75rem',
                    margin: '0 4px',
                    fontWeight: '400'
                  }}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    analytics.track('Click', {
                      element_id: 'reply',
                      parent_id: 'Comments',
                      type: 'BUTTON'
                    });
                    toggleReplyMode();
                  }}
                >
                  <Trans id="entity-comment.reply">Reply</Trans>
                </Link>
              )}
              {isOwner && (
                <>
                  <Link
                    color="text.primary"
                    sx={{
                      fontSize: '0.75rem',
                      margin: '0 4px',
                      fontWeight: '400'
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      analytics.track('Click', {
                        element_id: 'edit',
                        parent_id: 'Comments',
                        type: 'BUTTON'
                      });
                      enableEditMode();
                    }}
                    href="#"
                  >
                    <Trans id="entity-comment.edit">Edit</Trans>
                  </Link>
                </>
              )}
              {(isOwner || isAdminOrModerator) && (
                <Link
                  color="text.primary"
                  sx={{
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    margin: '0 4px',
                    fontWeight: '400'
                  }}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    analytics.track('Click', {
                      element_id: 'delete',
                      parent_id: 'Comments',
                      type: 'BUTTON'
                    });
                    setDeleteDialogOpen(true);
                  }}
                >
                  <Trans id="entity-comment.delete">Delete</Trans>
                </Link>
              )}
              &middot;
              <Box sx={{ paddingLeft: '4px' }}>
                <Typography variant="body1" sx={{ fontSize: '0.75rem' }}>
                  <TimeAgo time={comment.createdAt} />
                </Typography>
              </Box>
            </Box>
          </>
        ) : null}
        {replyMode && (
          <EntityCommentAddReply
            comment={comment}
            onCancel={closeReplyMode}
            enableImageUpload={enableImageUpload}
            onSubmitHandler={() => closeReplyMode()}
          />
        )}
        {editMode && (
          <EntityCommentUpdate
            comment={comment}
            onCancel={closeEditMode}
            enableImageUpload={enableImageUpload}
          />
        )}
        <EntityCommentReplies
          replyCount={comment?.commentsCount ?? 0}
          comment={comment}
          enableImageUpload={enableImageUpload}
        />
      </Box>
      <DeleteDialog
        open={deleteDialogOpen}
        onDelete={handleDeleteComment}
        onClose={() => setDeleteDialogOpen(false)}
        dialogTitle={
          <Trans id="entity-comment.delete-dialog.title">Delete comment?</Trans>
        }
        dialogContent={
          <Trans id="entity-comment.delete-dialog.content">
            Are you sure you want to delete this comment? This action can&apos;t
            be undone.
          </Trans>
        }
        confirmText={
          <Trans id="entity-comment.delete-dialog.confirm-text">
            Yes, delete comment
          </Trans>
        }
        cancelText={<Trans id="common.cancel">Cancel</Trans>}
      />
    </Box>
  );
}
