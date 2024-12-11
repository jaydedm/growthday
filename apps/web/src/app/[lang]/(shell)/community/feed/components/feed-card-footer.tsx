import { ReadMore } from '@/components/read-more';
import React, { useCallback } from 'react';
import { Plural, Trans } from '@lingui/macro';
import { EntityType } from '@/__generated__/API';
import { useRouter } from '@/hooks/use-router';
import {
  ChatBubbleOutlineOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined,
  OpenInNewOutlined,
  PlayCircleOutlined,
  EmojiEventsOutlined,
} from '@mui/icons-material';

import {
  Box,
  Button,
  Divider,
  Stack,
} from '@mui/material';
import { RenderHTML } from '@/libs/editor/html';

import { Schema } from '@/schema';
import { useCreateCommentLike } from '@/app/[lang]/(shell)/learn/api/comment-likes/create';
import { useDeleteCommentLike } from '@/app/[lang]/(shell)/learn/api/comment-likes/delete';
import { useGetUserCommentLike } from '@/app/[lang]/(shell)/learn/api/comment-likes/read';
import { EntityCommentAddReply } from '@/app/[lang]/(shell)/learn/components/comments/entity-comment-add-reply';
import { EntityCommentReplies } from '@/app/[lang]/(shell)/learn/components/comments/entity-comment-replies';
import { FeedItemUpdate } from './feed-item-update';

export type CommunityFeedItem = Schema['CommunityItem']['type'];

interface CommunityFeedCardFooterProps {
  item: CommunityFeedItem;
  open: () => void;
  isExpanded: boolean;
  href: string;
  mode: string;
  setMode: (value: string) => void;
}

export const CommunityFeedCardFooter: React.FC<
  CommunityFeedCardFooterProps
> = ({ item, open, isExpanded, href, setMode, mode }) => {

  const router = useRouter();

  const handleCommentClick = useCallback(async () => {
    open();
  }, [open]);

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
  // this only aplys for mondays motivation video see GD3-2492 comments
  const isFeatureVideo = item?.entityInfo?.entityType === EntityType.FEATURED_VIDEO;
  const showFeaturedVideo = !isFeatureVideo;

  const itemRedirectIcon = () => {
    let entityComponent = null;

    switch (item?.entityInfo?.entityType as EntityType) {
      case EntityType.DAILYFIRE:
        entityComponent = (<OpenInNewOutlined fontSize="small" />);
        break;
      case EntityType.CHALLENGE:
        entityComponent = (<EmojiEventsOutlined fontSize="small" />);
        break;
      default:
        entityComponent = (<PlayCircleOutlined fontSize="small" />);
        break;
    }
    return entityComponent;
  };

  const itemRedirectPhrase = () => {
    let entityComponent = null;

    switch (item?.entityInfo?.entityType as EntityType) {
      case EntityType.DAILYFIRE:
        entityComponent = <Trans id="community.feed.open-daily-fire">Open Daily Fire</Trans>;
        break;
      case EntityType.CHALLENGE:
        entityComponent = <Trans id="community.feed.join-challenge">Join Challenge</Trans>;
        break;
      case EntityType.COURSE:
      case EntityType.COURSE_LESSON:
      case EntityType.COURSE_CHAPTER:
        entityComponent = <Trans id="community.feed.watch-course">Watch Course</Trans>;
        break;
      default:
        entityComponent = <Trans id="community.feed.watch-video">Watch Video</Trans>;
        break;
    }
    return entityComponent;
  };

  return (
    <>
      {/** Post Content Area */}
      <Box p={2}>

        {mode === 'edit' ? <>
          <FeedItemUpdate
            feed={item}
            onCancel={() => setMode('')}
            enableImageUpload={false}
          />
        </> : <>
          <ReadMore lines={3}>
            <RenderHTML>{item.content}</RenderHTML>
          </ReadMore>
        </>
        }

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
        {showFeaturedVideo && (
          <Button
            component="label"
            variant="text"
            color="inherit"
            disableRipple={true}
            role={undefined}
            tabIndex={-1}
            startIcon={itemRedirectIcon()}
            href={href}
            onClick={() => {
              router.push(href);
              analytics.track('Click', {
                element_id: 'watch-video-button',
                parent_id: item.entityInfo?.entityId,
                type: 'BUTTON'
              });
            }}
          >
            {itemRedirectPhrase()}
          </Button>
        )}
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
    </>
  );
};
