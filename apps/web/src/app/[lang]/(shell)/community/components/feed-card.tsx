'use client';

import { ReadMore } from '@/components/read-more';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { RenderHTML } from '@/libs/editor/html';
import { Schema } from '@/schema';
import { getEntityPath } from '@/utils/get-entity-path';
import { Plural, Trans } from '@lingui/macro';
import {
  ChatBubbleOutlineOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined
} from '@mui/icons-material';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import {
  Box,
  Button,
  CardActionArea,
  CardContent,
  Divider,
  Stack,
  Theme,
  useMediaQuery
} from '@mui/material';
import { useCallback } from 'react';
import { useBoolean } from 'usehooks-ts';
import { CardToModal } from '../../components/dashboard/cards/card-to-modal-wrapper';
import { EntityCardImage } from '../../components/entity/entity-card-image';
import { useCreateCommentLike } from '../../learn/api/comment-likes/create';
import { useDeleteCommentLike } from '../../learn/api/comment-likes/delete';
import { useGetUserCommentLike } from '../../learn/api/comment-likes/read';
import { EntityCommentAddReply } from '../../learn/components/comments/entity-comment-add-reply';
import { EntityCommentReplies } from '../../learn/components/comments/entity-comment-replies';
import { CommunityFeedCardHeader } from './feed-card-header';

export type CommunityFeedItem = Schema['CommunityItem']['type'];

interface CommunityFeedCardProps {
  item: CommunityFeedItem;
  priority?: boolean;
}

export function CommunityFeedCard({ item, priority }: CommunityFeedCardProps) {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const entityCardDirection = isMobileView ? 'column' : 'row';
  const href = item.entityInfo ? getEntityPath(item.entityInfo) : '/';
  /************************************************************************ */
  /** Like Support */
  // Check if the user has liked this comment already
  const commentId = item.commentId;
  const threadId = item.entityInfo?.entityId;
  const likesCount = item.likesCount ?? 0;
  const { data: commentLike } = useGetUserCommentLike(commentId);
  const { mutate: createLike, isPending: creatingLike } =
    useCreateCommentLike();
  const { mutate: deleteLike, isPending: deletingLike } =
    useDeleteCommentLike();

  const handleLikeToggle = useCallback(async () => {
    if (!commentId || !threadId) return;

    if (commentLike) {
      analytics.track('Click', {
        element_id: 'community-card-unlike-button',
        parent_id: commentId,
        type: 'BUTTON'
      });
      deleteLike({
        id: commentLike.id,
        threadId,
        commentId,
        likesCount: likesCount,
        parentId: threadId,
        type: 'COMMENT'
      });
    } else {
      analytics.track('Click', {
        element_id: 'community-card-like-button',
        parent_id: commentId,
        type: 'BUTTON'
      });
      createLike({
        commentId,
        threadId,
        likesCount: likesCount,
        parentId: threadId,
        type: 'COMMENT'
      });
    }
  }, [commentId, threadId, commentLike, deleteLike, likesCount, createLike]);

  const LIKES_COUNT = likesCount ?? 0;
  const COMMENTS_COUNT = item.commentsCount ?? 0;

  const { value: isExpanded, setTrue: open, setFalse: close } = useBoolean();
  const handleCommentClick = useCallback(async () => {
    open();
  }, [open]);

  if (!item) return null;
  return (
    <Box mb={2}>
      <CardToModal onClose={close} isExpanded={isExpanded}>
        <CardContent sx={{ p: 1 }}>
          <CommunityFeedCardHeader
            displayName={item.displayName}
            profileImage={item.profileImage}
            createdAt={item.createdAt}
          />

          {/** Entity Info Area */}
          {item.entityInfo && (
            <CardActionArea href={href ?? ''}>
              <Box p={2} border={1} borderRadius={2} borderColor="grey.300">
                <Stack spacing={0} direction="row">
                  <EntityCardImage
                    entity={item.entityInfo}
                    width={isMobileView ? 160 : 296}
                    priority={priority}
                  />
                  {/* {entityCardDirection === 'row' && ( */}
                  <Stack flex={1} spacing={0} direction="column">
                    <CardContent
                      sx={{
                        minHeight: isMobileView ? 120 : 132,
                        pb: 0.5
                      }}
                    >
                      <TypographyEllipsis
                        rows={isMobileView ? 1 : 2}
                        gutterBottom
                        variant={isMobileView ? 'body1' : 'h6'}
                      >
                        {item.entityInfo.title}
                      </TypographyEllipsis>
                      <TypographyEllipsis
                        rows={isMobileView ? 2 : 4}
                        variant="body2"
                        color="text.secondary"
                      >
                        <RenderHTML color="text.secondary">
                          {item.entityInfo?.description}
                        </RenderHTML>
                      </TypographyEllipsis>
                    </CardContent>
                  </Stack>
                  {/* )} */}
                </Stack>
              </Box>
            </CardActionArea>
          )}

          {/** Post Content Area */}
          <Box p={2}>
            <ReadMore lines={3}>
              <RenderHTML>{item.content}</RenderHTML>
            </ReadMore>
          </Box>

          {/** Post Actions Area */}
          <Divider />
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="space-evenly"
            p={1}
          >
            <Button
              component="label"
              variant="text"
              disableRipple={true}
              color="inherit"
              role={undefined}
              tabIndex={-1}
              disabled={creatingLike || deletingLike}
              onClick={handleLikeToggle}
              startIcon={
                commentLike ? (
                  <FavoriteOutlined color="secondary" fontSize="small" />
                ) : (
                  <FavoriteBorderOutlined fontSize="small" />
                )
              }
            >
              <Plural
                id="dashboard.likeCount"
                value={LIKES_COUNT}
                one="# Like"
                other="# Likes"
              />
            </Button>

            <Button
              component="label"
              variant="text"
              disableRipple={true}
              color="inherit"
              role={undefined}
              tabIndex={-1}
              onClick={handleCommentClick}
              startIcon={<ChatBubbleOutlineOutlined fontSize="small" />}
            >
              <Plural
                id="dashboard.commentCount"
                value={COMMENTS_COUNT}
                one="# Comment"
                other="# Comments"
              />
            </Button>

            <Button
              component="label"
              variant="text"
              color="inherit"
              disableRipple={true}
              role={undefined}
              tabIndex={-1}
              startIcon={<PlayCircleOutlineIcon fontSize="small" />}
              href={href}
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'watch-video-button',
                  parent_id: item.entityInfo?.entityId,
                  type: 'BUTTON'
                });
              }}
            >
              <Trans id="community.feed.watch-video">Watch Video</Trans>
            </Button>
          </Stack>
          {isExpanded && (
            <Box p={2}>
              <EntityCommentAddReply
                comment={{
                  id: item.commentId,
                  threadId: item.parentId ?? ''
                }}
              />
              <EntityCommentReplies
                comment={{ id: item.commentId, threadId: item.parentId ?? '' }}
                replyCount={item.commentsCount ?? 0}
              />
            </Box>
          )}
        </CardContent>
      </CardToModal>
    </Box>
  );
}
