'use client';

import { Markdown } from '@/components/markdown';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { ThumbUp, ThumbUpOutlined } from '@mui/icons-material';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useCallback, useState } from 'react';
import { MediaCommentCreatedAtTime } from './comment-created-at-time';
import { CommentSelectionSetResponse } from '@/app/[lang]/(shell)/learn/api/comments/read';
import { MediaCommentUpdate } from '@/app/[lang]/(shell)/learn/components/media-comment-update';
import IconButton from '@mui/material/IconButton';
import { MediaCommentAddReply } from '@/app/[lang]/(shell)/learn/components/media-comment-add-reply';
import { useGetUserCommentLike } from '@/app/[lang]/(shell)/learn/api/comment-likes/read';
import { useCreateCommentLike } from '@/app/[lang]/(shell)/learn/api/comment-likes/create';
import { useDeleteCommentLike } from '@/app/[lang]/(shell)/learn/api/comment-likes/delete';
import { MediaCommentReplies } from '@/app/[lang]/(shell)/learn/components/media-comment-replies';
import { useGetSocialProof } from '@/api/social-proof/read';
import { CommentType } from '@/__generated__/API';
import { useDeleteCommentMutation } from '@/app/[lang]/(shell)/learn/api/comments/delete';

export type MediaCommentProps = {
  comment: CommentSelectionSetResponse;
};

export function MediaComment({ comment }: MediaCommentProps) {
  const userProfileId = authStore.useTracked.userId();
  const muiTheme = useTheme();
  const isOwner = !!userProfileId && userProfileId === comment.owner;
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
        type: 'BUTTON',
      });
      deleteLike({
        id: commentLike.id,
        commentId: comment.id,
      });
    } else {
      analytics.track('Click', {
        element_id: 'like-button',
        parent_id: comment.id,
        type: 'BUTTON',
      });
      createLike({
        commentId: comment.id,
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

  return (
    <>
      <Box
        key={comment.id}
        sx={{
          padding: '8px',
          borderRadius: '10px',
          display: 'flex',
        }}
      >
        <Box>
          <Box
            sx={{
              background: muiTheme.palette.secondary.light,
              margin: '0 8px 0 4px',
              padding: '8px',
              borderRadius: '100%',
              width: '35px',
              height: '35px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '1rem',
              fontWeight: '600',
              color: muiTheme.palette.text.primary,
            }}
          >
            {comment.author?.displayName?.at(0)?.toUpperCase()}
          </Box>
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: '600' }}>
            {comment.author?.displayName}
          </Typography>

          <MediaCommentCreatedAtTime commentCreatedAt={comment.createdAt} />

          {!editMode && (
            <>
              <Box
                sx={{
                  fontSize: '0.9rem',
                  margin: '0.5rem 0',
                  '& p': {
                    margin: 0,
                  },
                }}
              >
                <Markdown>{comment.content}</Markdown>
              </Box>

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
                    <ThumbUp
                      sx={{
                        width: '1rem',
                        height: '1rem',
                      }}
                    />
                  ) : (
                    <ThumbUpOutlined
                      sx={{
                        width: '1rem',
                        height: '1rem',
                      }}
                    />
                  )}
                </IconButton>
                <Typography
                  data-testid={'comment-likes-count'}
                  variant="body1"
                  sx={{
                    fontSize: '0.75rem',
                    paddingTop: '1px',
                    marginRight: '8px',
                  }}
                >
                  {commentSocialProof?.likesCount ?? 0}
                </Typography>

                {/*Do not allow comment nesting past maximum specified depth*/}
                {comment.type !== CommentType.REPLY && (
                  <Link
                    color="text.secondary"
                    sx={{
                      fontSize: '0.75rem',
                      marginRight: '8px',
                    }}
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      analytics.track('Click', {
                        element_id: 'reply',
                        parent_id: comment.id,
                        type: 'BUTTON',
                      });
                      toggleReplyMode();
                    }}
                  >
                    <Trans id="media-comment.reply">Reply</Trans>
                  </Link>
                )}

                {isOwner && (
                  <>
                    <Link
                      color="text.secondary"
                      sx={{
                        fontSize: '0.75rem',
                        marginRight: '8px',
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        analytics.track('Click', {
                          element_id: 'edit',
                          parent_id: comment.id,
                          type: 'BUTTON',
                        });
                        enableEditMode();
                      }}
                      href="#"
                    >
                      <Trans id="media-comment.edit">Edit</Trans>
                    </Link>
                    <Link
                      color="text.secondary"
                      sx={{ fontSize: '0.75rem', cursor: 'pointer' }}
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        analytics.track('Click', {
                          element_id: 'delete',
                          parent_id: comment.id,
                          type: 'BUTTON',
                        });
                        deleteCommentMutation({ comment });
                      }}
                    >
                      <Trans id="media-comment.delete">Delete</Trans>
                    </Link>
                  </>
                )}
              </Box>
            </>
          )}
        </Box>
      </Box>

      {replyMode && (
        <Box sx={{ paddingLeft: '40px' }}>
          <MediaCommentAddReply comment={comment} onCancel={closeReplyMode} />
        </Box>
      )}

      {editMode && (
        <Box sx={{ paddingLeft: '40px' }}>
          <MediaCommentUpdate comment={comment} onCancel={closeEditMode} />
        </Box>
      )}

      {/*Recursively render comment replies*/}
      <MediaCommentReplies
        replyCount={commentSocialProof?.commentsCount ?? 0}
        comment={comment}
      />
    </>
  );
}
