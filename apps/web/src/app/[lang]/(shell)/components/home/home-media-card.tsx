'use client';

import { GetEntityItem } from '@/app/[lang]/(shell)/learn/types';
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
import { ReactNode, SyntheticEvent, useMemo, useState } from 'react';

const MediaNotes = dynamic(
  () => import('@/app/[lang]/(shell)/learn/components/media-notes'),
  {
    ssr: false,
  }
);

const MediaComments = dynamic(
  () => import('@/app/[lang]/(shell)/learn/components/media-comments'),
  { ssr: false }
);

export type HomeMediaCardProps = {
  entity: GetEntityItem;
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
const COMMENTS_COUNT = 24;
const SHARE_COUNT = 243;
const LIKES_COUNT = 20;
const USER_LIKE_ID = '';

export function HomeMediaCard({ entity, children }: HomeMediaCardProps) {
  const [value, setValue] = useState<TabsEnum>(TabsEnum.Comments);

  const handleChange = (_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setValue(newValue);
    }
  };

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
              icon={
                USER_LIKE_ID ? (
                  <FavoriteOutlined color="secondary" fontSize="small" />
                ) : (
                  <FavoriteBorderOutlined fontSize="small" />
                )
              }
              iconPosition="start"
              label={<Trans id="home.tabLike">Like</Trans>}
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
            <MediaNotes entityId={entity.id} />
          </TabPanel>
          <TabPanel sx={{ p: 0 }} value={TabsEnum.Comments}>
            <MediaComments entityId={entity.id} />
          </TabPanel>
        </TabContext>
      </Stack>
    </Paper>
  );
}
