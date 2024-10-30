'use client';

import { useCreateEntityLike } from '@/api/entity-like/create';
import { useDeleteEntityLike } from '@/api/entity-like/delete';
import { useGetUserEntityLike } from '@/api/entity-like/read';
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
  Card,
  CardActionArea,
  CardContent,
  Divider,
  Stack,
  Theme,
  useMediaQuery
} from '@mui/material';
import { EntityCardImage } from '../../components/entity/entity-card-image';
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
  const entityId = item.entityInfo?.entityId;
  // Check if the user has liked this entity
  const { data: entityLike } = useGetUserEntityLike(entityId);
  // Add or remove entity like
  const { mutate: createLike, isPending: creatingEntityLike } =
    useCreateEntityLike();
  const { mutate: deleteLike, isPending: deletingEntityLike } =
    useDeleteEntityLike();

  const handleLikeToggle = async () => {
    if (!entityId) return;
  };

  // This code below basically works, but doesn't update the count optimistically
  // if (entityLike) {
  //   analytics.track('Click', {
  //     element_id: 'unlike-button',
  //     parent_id: entityId,
  //     type: 'BUTTON'
  //   });
  //   deleteLike({ id: entityLike.id, entityId });
  // } else {
  //   analytics.track('Click', {
  //     element_id: 'like-button',
  //     parent_id: entityId,
  //     type: 'BUTTON'
  //   });
  //   createLike({ entityId });
  // }
  //}, [entityLike, entityId, deleteLike, createLike]);

  const LIKES_COUNT = item.likesCount ?? 0;
  const COMMENTS_COUNT = item.commentsCount ?? 0;
  /************************************************************************ */

  /************************************************************************ */
  /** Comments Support */
  // const handleCommentClick = useCallback(async () => {

  // });

  /************************************************************************ */

  if (!item) return null;
  return (
    <Card sx={{ marginBottom: 2 }} elevation={1}>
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
            disabled={creatingEntityLike || deletingEntityLike}
            onClick={handleLikeToggle}
            startIcon={
              entityLike ? (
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
            disabled={creatingEntityLike || deletingEntityLike}
            // onClick={handleCommentClick}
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
                parent_id: entityId,
                type: 'BUTTON'
              });
            }}
          >
            <Trans id="community.feed.watch-video">Watch Video</Trans>
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
