'use client';

import { EntityItem } from '@/api/entities/types';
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
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import { tabsClasses } from '@mui/material/Tabs';
import dynamic from 'next/dynamic';
import { ReactNode, SyntheticEvent, useCallback, useState } from 'react';
import { useGetSocialProof } from '@/api/social-proof/read';
import { useGetUserEntityLike } from '@/api/entity-like/read';
import { useCreateEntityLike } from '@/api/entity-like/create';
import { useDeleteEntityLike } from '@/api/entity-like/delete';
import { CommentParentType } from '@/__generated__/API';
import { Card } from '@mui/material';
import { BackdropContainer } from './backdrop-container'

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

export type DashboardEntityWrapperProps = {
  entity: EntityItem;
  children?: ReactNode;
};

enum TabsEnum {
  Notes = 'notes',
  Comments = 'comments'
}

const StyledTabList = styled(TabList)({
  [`& .${tabsClasses.indicator}`]: {

  }
});

const StyledTab = styled(Tab)(({ theme }) => ({
  [`&.${tabClasses.root}`]: {
    minHeight: 0,
    padding: `0 12px`,
    margin: `8px 0`,
    '&:not(:last-child)': {
      borderRight: `1px solid ${theme.palette.divider}`
    },
    '&:first-child': {
      opacity: `1`
    }
  },
}));

export function DashboardEntityWrapper({
  entity,
  children,
}: DashboardEntityWrapperProps) {
  const [value, setValue] = useState<TabsEnum>(TabsEnum.Comments);
  const [showMoreComments, setShowMoreComments] = useState<Boolean>(false);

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

  const openBackDrop = () => setShowMoreComments(true);
  const closeBackDrop = () => setShowMoreComments(false);

  return (
    <BackdropContainer show={showMoreComments} onClose={closeBackDrop}>
      <Card sx={{ width: '100%' }}>
        <Paper sx={{ width: '100%' }}>
          <Stack borderRadius="inherit" direction="column">
            {children}
            <TabContext value={value}>
              <StyledTabList
                textColor="inherit"
                variant="fullWidth"
                onChange={handleChange}
                indicatorColor="secondary"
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
                  label={<Plural
                    id="home.likeCount"
                    value={LIKES_COUNT}
                    one="# Like"
                    other="# Likes"
                  />}
                />
                <StyledTab
                  disableRipple
                  icon={<ChatBubbleOutlineOutlined fontSize="small" />}
                  iconPosition="start"
                  label={<Plural
                    id="home.commentCount"
                    value={COMMENTS_COUNT}
                    one="# Comment"
                    other="# Comments"
                  />}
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
              <TabPanel sx={{ p: 2, maxHeight: '40vh' }} value={TabsEnum.Notes}>
                <EntityNote entity={entity} fill />
              </TabPanel>
              <TabPanel sx={{ p: 2, }} value={TabsEnum.Comments}>
                <EntityComments
                  parentType={CommentParentType.ENTITY}
                  parentId={entity.slugId}
                  openBackDrop={openBackDrop}
                  showMoreComments={showMoreComments}
                  displayFirstComment
                />
              </TabPanel>
            </TabContext>
          </Stack>
        </Paper>
      </Card>
    </BackdropContainer>
  );
}
