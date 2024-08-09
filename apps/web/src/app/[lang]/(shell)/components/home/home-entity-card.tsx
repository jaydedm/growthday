'use client';

import { EntityItem } from '@/api/entities/types';
import { SocialShareButton } from '@/components/social-share/social-share-button';
import { authStore } from '@/stores/auth-store';
import { Plural, Trans } from '@lingui/macro';
import {
  ChatBubbleOutlineOutlined,
  EditNoteOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined
} from '@mui/icons-material';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import { tabsClasses } from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import { ReactNode, SyntheticEvent, useCallback, useState } from 'react';
import { useGetSocialProof } from '@/api/social-proof/read';
import { useGetUserEntityLike } from '@/api/entity-like/read';
import { useCreateEntityLike } from '@/api/entity-like/create';
import { useDeleteEntityLike } from '@/api/entity-like/delete';
import { CommentParentType } from '@/__generated__/API';

const EntityComments = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/entity-comments'
    ).then((mod) => mod.EntityComments),
  { ssr: false }
);

const EntityNote = dynamic(
  () =>
    import('@/app/[lang]/(shell)/learn/components/notes/entity-note').then(
      (mod) => mod.EntityNote
    ),
  { ssr: false }
);

export type HomeEntityCardProps = {
  entity: EntityItem;
  children?: ReactNode;
  sharePathname?: string;
};

enum TabsEnum {
  Notes = 'notes',
  Comments = 'comments'
}

const StyledTabList = styled(TabList)({
  [`& .${tabsClasses.indicator}`]: {
    display: 'none'
  }
});

const StyledTab = styled(Tab)(({ theme }) => ({
  [`&.${tabClasses.root}`]: {
    minHeight: 0,
    padding: `0 12px`,
    margin: `8px 0`,
    '&:not(:last-child)': {
      borderRight: `1px solid ${theme.palette.divider}`
    }
  }
}));

export function HomeEntityCard({
  entity,
  children,
  sharePathname
}: HomeEntityCardProps) {
  const user = authStore.get.user();
  const [value, setValue] = useState<TabsEnum>(TabsEnum.Comments);

  const handleChange = (_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setValue(newValue);
    }
  };

  // Get social proof
  const { data: entitySocialProof } = useGetSocialProof(entity.slugId);

  // Likes count
  const LIKES_COUNT = entitySocialProof?.likesCount ?? 0;
  const COMMENTS_COUNT = entitySocialProof?.commentsCount ?? 0;

  const SHARES_COUNT = entitySocialProof?.sharesCount ?? 0;

  // Check if the user has liked this entity
  const { data: entityLike } = useGetUserEntityLike(entity.slugId);

  // Add or remove entity like
  const { mutate: createLike, isPending: creatingEntityLike } =
    useCreateEntityLike();
  const { mutate: deleteLike, isPending: deletingEntityLike } =
    useDeleteEntityLike();

  const handleLikeToggle = useCallback(async () => {
    if (entityLike) {
      analytics.track('Click', {
        element_id: 'unlike-button',
        parent_id: entity.slugId,
        type: 'BUTTON'
      });
      deleteLike({ id: entityLike.id, entityId: entity.slugId });
    } else {
      analytics.track('Click', {
        element_id: 'like-button',
        parent_id: entity.slugId,
        type: 'BUTTON'
      });
      createLike({ entityId: entity.slugId });
    }
  }, [entityLike, entity.slugId, deleteLike, createLike]);

  return (
    <Paper>
      <Stack borderRadius="inherit" direction="column">
        {children}
        <Stack px={2} py={1} alignItems="center" justifyContent="space-between">
          <Stack alignItems="center">
            {LIKES_COUNT > 0 ? (
              <FavoriteOutlined color="secondary" fontSize="small" />
            ) : (
              <FavoriteBorderOutlined fontSize="small" />
            )}
            <Typography variant="body2" color="text.secondary">
              <Plural
                id="home.likeCount"
                value={LIKES_COUNT}
                one="# Like"
                other="# Likes"
              />
            </Typography>
            {sharePathname && (
              <SocialShareButton
                pathname={`/${sharePathname}?dt=${dayjs.tz().format('DDMMYY')}${
                  user?.zoneinfo ? `&tz=${user.zoneinfo}` : ``
                }`}
                title={entity.title}
                entityId={entity.slugId}
              />
            )}
          </Stack>
          <Stack alignItems="center">
            <Typography variant="body2" color="text.secondary">
              <Plural
                id="home.commentCount"
                value={COMMENTS_COUNT}
                one="# Comment"
                other="# Comments"
              />{' '}
              •{' '}
              <Plural
                id="home.shareCount"
                value={SHARES_COUNT}
                one="# Share"
                other="# Shares"
              />
            </Typography>
          </Stack>
        </Stack>
        <Divider />
        <TabContext value={value}>
          <StyledTabList
            textColor="secondary"
            variant="fullWidth"
            onChange={handleChange}
          >
            <StyledTab
              disableRipple
              disabled={creatingEntityLike || deletingEntityLike}
              onClick={handleLikeToggle}
              icon={
                entityLike ? (
                  <FavoriteOutlined color="secondary" fontSize="small" />
                ) : (
                  <FavoriteBorderOutlined fontSize="small" />
                )
              }
              iconPosition="start"
              label={
                entityLike ? (
                  <Trans id="home.tabUnlike">Unlike</Trans>
                ) : (
                  <Trans id="home.tabLike">Like</Trans>
                )
              }
            />
            <StyledTab
              disableRipple
              icon={<ChatBubbleOutlineOutlined fontSize="small" />}
              iconPosition="start"
              label={<Trans id="home.tabComments">Comments</Trans>}
              value={TabsEnum.Comments}
            />
            <StyledTab
              disableRipple
              icon={<EditNoteOutlined fontSize="small" />}
              iconPosition="start"
              label={<Trans id="home.tabNotes">Notes</Trans>}
              value={TabsEnum.Notes}
            />
          </StyledTabList>
          <TabPanel sx={{ p: 2 }} value={TabsEnum.Notes}>
            <EntityNote entity={entity} />
          </TabPanel>
          <TabPanel sx={{ p: 2 }} value={TabsEnum.Comments}>
            <EntityComments
              parentType={CommentParentType.ENTITY}
              parentId={entity.slugId}
              commentContainerStyles={{ maxHeight: '500px', overflowY: 'auto' }}
            />
          </TabPanel>
        </TabContext>
      </Stack>
    </Paper>
  );
}
