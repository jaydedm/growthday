'use client';

import { CommentVisibility } from '@/API';
import { UpdateCommentMutationVariables } from '../graphql/mutations/update-comment.generated';
import { authStore } from '@/stores/auth-store';
import { Plural, Trans } from '@lingui/macro';
import ThumbUpOutlineIcon from '@mui/icons-material/ThumbUpOffAlt';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useEffect, useMemo, useState } from 'react';
import sanitizeHtml from 'sanitize-html';
import { useCreateCommentMutation } from '../api/comments/create';
import { useDeleteCommentMutation } from '../api/comments/delete';
import { useUpdateCommentMutation } from '../api/comments/update';
import { ListCommentItem } from '../types';
import { CommentsEditor } from './media-comment-editor';

export function MediaComment({
  entityId,
  comment,
}: {
  entityId: string;
  comment: ListCommentItem;
}) {
  const muiTheme = useTheme();
  const [editMode, setEditMode] = useState(false);
  const [replyMode, setReplyMode] = useState(false);
  const [currentValue, setCurrentValue] = useState(comment.content ?? '');
  const { isPending: commentIsUpdating, mutateAsync: updateCommentMutation } =
    useUpdateCommentMutation(entityId);
  const { mutateAsync: deleteCommentMutation } =
    useDeleteCommentMutation(entityId);
  const {
    isPending: commentReplyIsCreating,
    mutateAsync: createCommentMutation,
  } = useCreateCommentMutation(entityId);

  useEffect(() => {
    if (comment.content !== currentValue) {
      setCurrentValue(comment.content || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comment.content]);

  const updateComment = async (commentContent: string) => {
    const sanitizedComment = sanitizeHtml(commentContent);

    const payload: UpdateCommentMutationVariables = {
      input: {
        id: comment.id,
        content: sanitizedComment,
        _version: comment._version,
      },
    };

    if (comment.commentRepliesId) {
      payload.input.commentRepliesId = comment.commentRepliesId;
    }

    await updateCommentMutation(payload);
    setEditMode(false);
  };

  const createCommentReply = async (commentReply: string) => {
    const sanitizedHtmlComment = sanitizeHtml(commentReply);
    await createCommentMutation({
      input: {
        entityId,
        content: sanitizedHtmlComment,
        commentRepliesId: comment.id,
        commentVisibility: CommentVisibility.Visible,
      },
    });
    setReplyMode(false);
  };

  const createdAtInfo = useMemo(() => {
    const createdAtMilli = Date.now() - +new Date(comment.createdAt);

    const seconds = createdAtMilli * (1 / 1000);
    const minutes = seconds * (1 / 60);
    const hours = minutes * (1 / 60);
    const days = hours * (1 / 24);
    const months = days * (1 / 30);
    const years = months * (1 / 12);

    const times = { seconds, minutes, hours, days, months, years };

    let time = 0;
    let timeUnit = '';

    for (const [unit, value] of Object.entries(times)) {
      if (value >= 1) {
        time = Math.floor(value);
        timeUnit = unit;
      }
    }

    return {
      time,
      timeUnit: timeUnit as
        | 'seconds'
        | 'minutes'
        | 'hours'
        | 'days'
        | 'months'
        | 'years',
    };
  }, [comment.createdAt]);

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
            {comment.author?.displayName[0].toUpperCase()}
          </Box>
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontSize: '1rem', fontWeight: '600' }}>
            {comment.author?.displayName}
          </Typography>

          <Typography variant="body1" sx={{ fontSize: '0.65rem' }}>
            {createdAtInfo.timeUnit === 'seconds' && (
              <Plural
                id="media-comment.created-at-seconds-ago"
                value={createdAtInfo.time}
                one="1 second ago"
                other="# seconds ago"
              />
            )}
            {createdAtInfo.timeUnit === 'minutes' && (
              <Plural
                id="media-comment.created-at-minutes-ago"
                value={createdAtInfo.time}
                one="1 minute ago"
                other="# minutes ago"
              />
            )}
            {createdAtInfo.timeUnit === 'hours' && (
              <Plural
                id="media-comment.created-at-hours-ago"
                value={createdAtInfo.time}
                one="1 hour ago"
                other="# hours ago"
              />
            )}
            {createdAtInfo.timeUnit === 'days' && (
              <Plural
                id="media-comment.created-at-days-ago"
                value={createdAtInfo.time}
                one="1 day ago"
                other="# days ago"
              />
            )}
            {createdAtInfo.timeUnit === 'months' && (
              <Plural
                id="media-comment.created-at-months-ago"
                value={createdAtInfo.time}
                one="1 month ago"
                other="# months ago"
              />
            )}
            {createdAtInfo.timeUnit === 'years' && (
              <Plural
                id="media-comment.created-at-years-ago"
                value={createdAtInfo.time}
                one="1 year ago"
                other="# years ago"
              />
            )}
          </Typography>

          {!editMode && (
            <>
              <Box
                dangerouslySetInnerHTML={{
                  __html: currentValue as TrustedHTML,
                }}
                sx={{
                  fontSize: '0.9rem',
                  margin: '0.5rem 0',
                  '& p': {
                    margin: 0,
                  },
                }}
              />

              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton
                  aria-label="Thumbs up comment"
                  sx={{ padding: '0 4px' }}
                >
                  <ThumbUpOutlineIcon
                    sx={{
                      width: '1rem',
                      height: '1rem',
                    }}
                  />
                </IconButton>
                <Typography
                  variant="body1"
                  sx={{
                    fontSize: '0.75rem',
                    paddingTop: '1px',
                    marginRight: '8px',
                  }}
                >
                  0
                </Typography>

                {!comment.commentRepliesId && (
                  <Link
                    color="text.secondary"
                    sx={{
                      fontSize: '0.75rem',
                      marginRight: '8px',
                    }}
                    onClick={() => setReplyMode((prevState) => !prevState)}
                  >
                    <Trans id="media-comment.reply">Reply</Trans>
                  </Link>
                )}

                {comment.owner === authStore.get.user()?.userId && (
                  <>
                    <Link
                      color="text.secondary"
                      sx={{
                        fontSize: '0.75rem',
                        marginRight: '8px',
                      }}
                      onClick={() => setEditMode(true)}
                    >
                      <Trans id="media-comment.edit">Edit</Trans>
                    </Link>
                    <Link
                      color="text.secondary"
                      sx={{ fontSize: '0.75rem', cursor: 'pointer' }}
                      onClick={() =>
                        deleteCommentMutation({
                          input: {
                            id: comment.id,
                            _version: comment._version,
                          },
                        })
                      }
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
          <CommentsEditor
            entityId={entityId}
            mode="REPLY"
            onCancelHandler={() => setReplyMode(false)}
            onSubmitHandler={(commentReply: string) => {
              createCommentReply(commentReply);
            }}
            onSubmitLoading={commentReplyIsCreating}
          />
        </Box>
      )}

      {editMode && (
        <Box sx={{ paddingLeft: '40px' }}>
          <CommentsEditor
            entityId={entityId}
            mode="EDIT"
            commentContent={currentValue}
            onCancelHandler={() => setEditMode(false)}
            onSubmitHandler={(commentContent: string) => {
              updateComment(commentContent);
            }}
            onSubmitLoading={commentIsUpdating}
          />
        </Box>
      )}

      {!comment.commentRepliesId && (
        <Box sx={{ paddingLeft: '30px' }}>
          {comment.replies?.items?.map((commentReply) => (
            <MediaComment
              key={commentReply?.id}
              comment={commentReply!}
              entityId={entityId}
            />
          ))}
        </Box>
      )}
    </>
  );
}
