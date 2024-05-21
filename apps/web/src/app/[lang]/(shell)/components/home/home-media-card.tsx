'use client';

// import { GetEntityItem } from '@/app/[lang]/(shell)/learn/types';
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
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import { tabsClasses } from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import dynamic from 'next/dynamic';
import { ReactNode, SyntheticEvent, useMemo, useState } from 'react';
// import { useEntityCommentCount } from '../../hooks/use-entity-comment-count';
import { authStore } from '@/stores/auth-store';
// import { useCreateEntitySocialProofLikeMutation } from '../../api/entitySocialProof/create';
// import { useDeleteEntitySocialProofLikeMutation } from '../../api/entitySocialProof/delete';
// import { useEntitySocialProofQuery } from '../../api/entitySocialProof/read';
// import { useOnUpdateEntitySocialProofSubscription } from '../../api/entitySocialProof/update';

const MediaNotes = dynamic(
  () => import('@/app/[lang]/(shell)/learn/components/media-notes'),
  {
    ssr: false,
  }
);

// const MediaComments = dynamic(
//   () => import('@/app/[lang]/(shell)/learn/components/media-comments'),
//   { ssr: false }
// );

// export type HomeMediaCardProps = {
//   entity: GetEntityItem;
//   children?: ReactNode;
// };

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

export function HomeMediaCard({ entity, children }: any /* HomeMediaCardProps */) {
  const [value, setValue] = useState<TabsEnum>(TabsEnum.Comments);
  const userId = authStore.get.user()?.userId;

  const handleChange = (_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setValue(newValue);
    }
  };

  // const COMMENTS_COUNT = useEntityCommentCount(entity.id);
  // const { data: entitySocialProof } = useEntitySocialProofQuery(entity.id);
  // useOnUpdateEntitySocialProofSubscription(entity.id);

  // const {
  //   isPending: creatingEntityLike,
  //   mutateAsync: createEntityLikeMutation,
  // } = useCreateEntitySocialProofLikeMutation();

  // const {
  //   isPending: deletingEntityLike,
  //   mutateAsync: deleteEntityLikeMutation,
  // } = useDeleteEntitySocialProofLikeMutation();

  // const socialProofLike = useMemo(
  //   () =>
  //     entitySocialProof?.likes?.items.find(
  //       (like) => like?.userProfileOwner === userId
  //     ),
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  //   [
  //     entitySocialProof,
  //     entitySocialProof?.likesCount,
  //     entitySocialProof?.likes?.items,
  //     userId,
  //   ]
  // );

  // const LIKES_COUNT = entitySocialProof?.likesCount ?? 0;

  return (
    <Paper>
      <Stack borderRadius="inherit" direction="column">
        {children}
        <Stack px={2} py={1} alignItems="center" justifyContent="space-between">
          <Stack alignItems="center">
            {/* {LIKES_COUNT > 0 ? (
              <FavoriteOutlined color="secondary" fontSize="small" />
            ) : (
              <FavoriteBorderOutlined fontSize="small" />
            )} */}
            <Typography variant="body2" color="text.secondary">
              {/* <Plural
                id="home.likeCount"
                value={LIKES_COUNT}
                one="# Like"
                other="# Likes"
              /> */}
            </Typography>
          </Stack>
          <Stack alignItems="center">
            <Typography variant="body2" color="text.secondary">
              {/* <Plural
                id="home.commentCount"
                value={COMMENTS_COUNT}
                one="# Comment"
                other="# Comments"
              />{' '} */}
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
            {/* <StyledTab
              disableRipple
              icon={
                !!socialProofLike ? (
                  <IconButton
                    disabled={creatingEntityLike || deletingEntityLike}
                    onClick={() =>
                      deleteEntityLikeMutation({
                        socialProof: entitySocialProof,
                        entitySocialProofLikeId: socialProofLike.id,
                      })
                    }
                  >
                    <FavoriteOutlined color="secondary" fontSize="small" />
                  </IconButton>
                ) : (
                  <IconButton
                    disabled={creatingEntityLike || deletingEntityLike}
                    onClick={() =>
                      createEntityLikeMutation({
                        entityId: entity.id,
                        socialProof: entitySocialProof,
                      })
                    }
                  >
                    <FavoriteBorderOutlined fontSize="small" />
                  </IconButton>
                )
              }
              iconPosition="start"
              label={<Trans id="home.tabLike">Like</Trans>}
            /> */}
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
            <MediaNotes entityId={entity.id} entityType={entity.entityType as any} />
          </TabPanel>
          <TabPanel sx={{ p: 0 }} value={TabsEnum.Comments}>
            {/* <MediaComments
              entityId={entity.id}
              commentContainerStyles={{ maxHeight: '500px', overflowY: 'auto' }}
            /> */}
          </TabPanel>
        </TabContext>
      </Stack>
    </Paper>
  );
}
