'use client';

import { useCallback, useState } from 'react';
import { CommentType } from '@/__generated__/API';
import { useGetSocialProof } from '@/api/social-proof/read';
import { useGetCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { RenderHTML } from '@/libs/editor/html';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { FavoriteBorderOutlined, FavoriteOutlined } from '@mui/icons-material';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { styled, Theme } from '@mui/material/styles';
import { Plural } from '@lingui/macro';
import { ReadMore } from '@/components/read-more';
import { useCreateCommentLike } from '../../api/comment-likes/create';
import { useDeleteCommentLike } from '../../api/comment-likes/delete';
import { useGetUserCommentLike } from '../../api/comment-likes/read';
import { useDeleteCommentMutation } from '../../api/comments/delete';
import { CommentSelectionSetResponse } from '../../api/comments/read';
import { EntityCommentAddReply } from './entity-comment-add-reply';
import { EntityCommentAuthorAvatar } from './entity-comment-author-avatar';
import { EntityCommentCreatedAtTime } from './entity-comment-created-at-time';
import { EntityCommentReplies } from './entity-comment-replies';
import { EntityCommentUpdate } from './entity-comment-update';

export type EntityCommentProps = {
  comment: CommentSelectionSetResponse;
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
  ...(isSecondary ? {
    [theme.breakpoints.down('sm')]: {
      display: 'none'
    },
  } : {}),
}));

export function EntityComment({ comment }: EntityCommentProps) {
  const userProfileId = authStore.useTracked.userId();
  const { data: currentUserProfile } = useGetCurrentUserProfile();
  const isOwner =
    !!userProfileId &&
    currentUserProfile?.publicProfileId === comment.author?.publicProfileId;
  const isLoggedIn = !!userProfileId;
  const [editMode, setEditMode] = useState(false);
  const [replyMode, setReplyMode] = useState(false);

  const closeEditMode = useCallback(() => {
    setEditMode(false);
  }, []);

  const closeReplyMode = useCallback(() => {
    setReplyMode(false);
  }, []);

  const toggleReplyMode = useCallback(() => {
    setReplyMode((prev) => !prev);
  }, []);

  const { mutate: deleteCommentMutation } = useDeleteCommentMutation();

  // Check if the user has liked this entity
  const { data: commentLike } = useGetUserCommentLike(comment.id);
  const { data: commentSocialProof } = useGetSocialProof(comment.id);

  // Add or remove entity like
  const { mutate: createLike, isPending: creatingCommentLike } =
    useCreateCommentLike();
  const { mutate: deleteLike, isPending: deletingCommentLike } =
    useDeleteCommentLike();

  const handleLikeToggle = useCallback(async () => {
    if (commentLike) {
      analytics.track('Click', {
        element_id: 'unlike-button',
        parent_id: comment.id,
        type: 'BUTTON'
      });
      deleteLike({
        id: commentLike.id,
        commentId: comment.id
      });
    } else {
      analytics.track('Click', {
        element_id: 'like-button',
        parent_id: comment.id,
        type: 'BUTTON'
      });
      createLike({
        commentId: comment.id
      });
    }
  }, [comment, commentLike, createLike, deleteLike]);

  const enableEditMode = () => {
    if (!isOwner) {
      return;
    }
    if (replyMode) {
      setReplyMode(false);
    }

    setEditMode(true);
  };
  // Likes count
  const LIKES_COUNT = commentSocialProof?.likesCount ?? 0;

  return (
    <>
      <Box
        key={comment.id}
        sx={{
          borderRadius: '10px',
          display: 'flex',
        }}
      >
        <StyledAvatarContainer isSecondary={editMode}>
          <EntityCommentAuthorAvatar comment={comment} />
        </StyledAvatarContainer>
        <Box sx={{ width: '100%' }}>
          {!editMode && (
            <>
              <CommentContainer  >
                <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: '600' }}>
                  {comment.author?.displayName}
                </Typography>
                <ReadMore lines={4}>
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
                      color="secondary" fontSize="small"
                    />
                  ) : (
                    <FavoriteBorderOutlined
                      sx={{
                        width: '1rem',
                        height: '1rem'
                      }}
                      color="secondary" fontSize="small"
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
                  {LIKES_COUNT ? (<Plural
                    id="home.likeCount"
                    value={LIKES_COUNT}
                    one="# Like"
                    other="# Likes"
                  />) :
                    0
                  }

                </Typography>
                {/*Do not allow comment nesting past maximum specified depth*/}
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
                        parent_id: comment.id,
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
                          parent_id: comment.id,
                          type: 'BUTTON'
                        });
                        enableEditMode();
                      }}
                      href="#"
                    >
                      <Trans id="entity-comment.edit">Edit</Trans>
                    </Link>
                    <Link
                      color="text.primary"
                      sx={{
                        fontSize: '0.75rem', cursor: 'pointer', margin: '0 4px',
                        fontWeight: '400'
                      }}
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        analytics.track('Click', {
                          element_id: 'delete',
                          parent_id: comment.id,
                          type: 'BUTTON'
                        });
                        deleteCommentMutation({ comment });
                      }}
                    >
                      <Trans id="entity-comment.delete">Delete</Trans>
                    </Link>
                  </>
                )}
                &middot;
                <Box sx={{ paddingLeft: '4px' }}>
                  <EntityCommentCreatedAtTime commentCreatedAt={comment.createdAt} />
                </Box>
              </Box>
            </>
          )}
          {replyMode && (
            <Box >
              <EntityCommentAddReply comment={comment} onCancel={closeReplyMode} />
            </Box>
          )}
          {editMode && (
            <Box >
              <EntityCommentUpdate comment={comment} onCancel={closeEditMode} />
            </Box>
          )}
          {/*Recursively render comment replies*/}
          <EntityCommentReplies
            replyCount={commentSocialProof?.commentsCount ?? 0}
            comment={comment}
          />
        </Box>
      </Box >
    </>
  );
}
