'use client';

import { CommentParentType } from '@/__generated__/API';
import { EntityComments } from '@/app/[lang]/(shell)/learn/components/comments/entity-comments';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import { useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import { useTheme } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import dynamic from 'next/dynamic';
import { SyntheticEvent, useCallback, useState } from 'react';
import { TabsEnum, TabsEntityId } from './components/thread'
import { ChatThread } from './components/thread'
import { LeftSubNav } from '../../components/left-subnav';

const CreateComment = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/create-comment'
    ).then((mod) => mod.CreateComment),
  { ssr: false }
);

export default function ChatPage({ }) {
  const theme = useTheme();
  const isMediumScreen = useMediaQuery(theme.breakpoints.up('md'));
  const [selectedTab, setSelectedTab] = useState<TabsEnum>(TabsEnum.General);

  const handleChange = useCallback((_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setSelectedTab(newValue);
    }
  }, []);

  return (
    <TabContext value={selectedTab}>
      <Grid container gap={3}>
        <Grid
          item
          sx={{
            flex: {
              xs: '0 0 100%',
              md: '0 0 200px'
            }
          }}
        >
          <LeftSubNav
            onChange={handleChange}
            withBackground
            orientation={isMediumScreen ? 'vertical' : 'horizontal'}
          >
            <Tab
              disableRipple
              label={
                <Typography
                  component="span"
                  data-testid="community-feed-title"
                >
                  <Trans id="community.chat.tabs.general">General</Trans>
                </Typography>
              }
              value={TabsEnum.General}
            />
            <Tab
              disableRipple
              label={
                <Typography
                  data-testid="community-chat-title"
                  component="span"
                >
                  <Trans id="community.chat.tabs.CHPC">CHPC</Trans>
                </Typography>
              }
              value={TabsEnum.CHPC}
            />
            <Tab
              disableRipple
              label={
                <Typography
                  data-testid="community-meetup-title"
                  component="span"
                >
                  <Trans id="community.chat.tabs.ULTRA">ULTRA</Trans>
                </Typography>
              }
              value={TabsEnum.ULTRA}
            />
          </LeftSubNav>
        </Grid>
        <Grid
          item
          xs
          sx={{
            flex: '1 1 auto'
          }}
        >
          <Box>
            <TabPanel value={TabsEnum.General} sx={{ p: 0 }}>
              <Card
                sx={{
                  padding: '1rem',
                  marginBottom: 3
                }}
              >
                {/* TODO When ultra and CHPC entitlemens are setup just pass valye to parent id and chat will work*/}
                <CreateComment
                  threadId={TabsEntityId[TabsEnum.General]}
                  parentType={CommentParentType.COMMUNITY_CHAT}
                  parentId={TabsEntityId[TabsEnum.General]}
                />
              </Card>
              <Card
                sx={{
                  padding: '1rem',
                  marginBottom: '2rem'
                }}
              >
                {/* TODO When ultra and CHPC entitlemens are setup just pass the selectedTab to parentid and threadId*/}
                <EntityComments
                  parentId={TabsEntityId[TabsEnum.General]}
                  parentType={CommentParentType.COMMUNITY_CHAT}
                  threadId={TabsEntityId[TabsEnum.General]}
                />
              </Card>
            </TabPanel>
            <TabPanel value={TabsEnum.CHPC}>
              <ChatThread viewType={TabsEnum.CHPC} />
            </TabPanel>
            <TabPanel value={TabsEnum.ULTRA}>
              <ChatThread viewType={TabsEnum.ULTRA} />
            </TabPanel>
          </Box>
        </Grid>
      </Grid>
    </TabContext>
  );
}
