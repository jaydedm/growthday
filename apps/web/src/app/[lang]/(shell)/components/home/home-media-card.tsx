'use client';

import { EntityItem } from '@/api/entities/types';
import { Plural, Trans } from '@lingui/macro';
import {
  ChatBubbleOutlineOutlined,
  EditNoteOutlined,
  FavoriteBorderOutlined,
  FavoriteOutlined,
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
import dynamic from 'next/dynamic';
import { ReactNode, SyntheticEvent, useCallback, useState } from 'react';
// import { useEntityCommentCount } from '../../hooks/use-entity-comment-count';
// import { useEntitySocialProofQuery } from '@/api/entitySocialProof/read';
import { useGetUserEntityLike } from '@/api/entityLike/read';
// import { useCreateEntityLike } from '@/api/entityLike/create';
// import { useDeleteEntityLike } from '@/api/entityLike/delete';
// import { useCreateEntitySocialProofLikeMutation } from '../../api/entitySocialProof/create';
// import { useDeleteEntitySocialProofLikeMutation } from '../../api/entitySocialProof/delete';
// import { useEntitySocialProofQuery } from '../../api/entitySocialProof/read';
// import { useOnUpdateEntitySocialProofSubscription } from '../../api/entitySocialProof/update';

// const MediaComments = dynamic(
//   () => import('@/app/[lang]/(shell)/learn/components/media-comments'),
//   { ssr: false }
// );

const DailyFireNote = dynamic(
  () => import('../../notes/components/daily-fire-note'),
  { ssr: false }
);

export type HomeMediaCardProps = {
  entity: EntityItem;
  children?: ReactNode;
};

enum TabsEnum {
  Notes = 'notes',
  Comments = 'comments',
}

const StyledTabList = styled(TabList)({
  [`& .${tabsClasses.indicator}`]: {
    display: 'none',
  },
});

const StyledTab = styled(Tab)(({ theme }) => ({
  [`&.${tabClasses.root}`]: {
    minHeight: 0,
    padding: `0 12px`,
    margin: `8px 0`,
    '&:not(:last-child)': {
      borderRight: `1px solid ${theme.palette.divider}`,
    },
  },
}));

/*TODO: count*/
const SHARE_COUNT = 243;
const COMMENTS_COUNT = 54;

export function HomeMediaCard({ entity, children }: HomeMediaCardProps) {
  const [value, setValue] = useState<TabsEnum>(TabsEnum.Comments);

  const handleChange = (_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setValue(newValue);
    }
  };

  // const COMMENTS_COUNT = useEntityCommentCount(entity.id);

  // Get social proof
  // const { data: entitySocialProof } = useEntitySocialProofQuery(entity.slugId);
  // Likes count
  // const LIKES_COUNT = entitySocialProof?.likesCount ?? 0;
  const LIKES_COUNT = 0;

  // Check if the user has liked this entity
  // const { data: entityLike } = useGetUserEntityLike(entity.slugId);
  //
  // // Add or remove entity like
  // const { mutate: createLike, isPending: creatingEntityLike } =
  //   useCreateEntityLike();
  // const { mutate: deleteLike, isPending: deletingEntityLike } =
  //   useDeleteEntityLike();

  // const handleLikeToggle = useCallback(async () => {
  //   if (entityLike) {
  //     analytics.track('Click', {
  //       element_id: 'unlike-button',
  //       parent_id: entity.slugId,
  //       type: 'BUTTON',
  //     });
  //     deleteLike({ id: entityLike.id, entityId: entity.slugId });
  //   } else {
  //     analytics.track('Click', {
  //       element_id: 'like-button',
  //       parent_id: entity.slugId,
  //       type: 'BUTTON',
  //     });
  //     createLike({ entityId: entity.slugId });
  //   }
  // }, [entityLike, entity.slugId, deleteLike, createLike]);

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
                value={SHARE_COUNT}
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
              // disabled={creatingEntityLike || deletingEntityLike}
              // onClick={handleLikeToggle}
              // icon={
              //   entityLike ? (
              //     <FavoriteOutlined color="secondary" fontSize="small" />
              //   ) : (
              //     <FavoriteBorderOutlined fontSize="small" />
              //   )
              // }
              iconPosition="start"
            // label={
            //   entityLike ? (
            //     <Trans id="home.tabUnlike">Unlike</Trans>
            //   ) : (
            //     <Trans id="home.tabLike">Like</Trans>
            //   )
            // }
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
          <TabPanel sx={{ p: 0 }} value={TabsEnum.Notes}>
            <DailyFireNote entity={entity} />
          </TabPanel>
          <TabPanel sx={{ p: 0 }} value={TabsEnum.Comments}>
            {/*<MediaComments*/}
            {/*  entityId={entity.id}*/}
            {/*  commentContainerStyles={{ maxHeight: '500px', overflowY: 'auto' }}*/}
            {/*/>*/}
          </TabPanel>
        </TabContext>
      </Stack>
    </Paper>
  );
}
