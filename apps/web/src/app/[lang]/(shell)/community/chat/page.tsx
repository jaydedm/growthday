'use client';

import { CommentParentType } from '@/__generated__/API';
import { EntityComments } from '@/app/[lang]/(shell)/learn/components/comments/entity-comments';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { useMediaQuery } from '@mui/material';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import { styled, useTheme } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import dynamic from 'next/dynamic';
import { SyntheticEvent, useCallback, useState } from 'react';
import { TabsEnum, TabsEntityId } from './components/thread'
import { ChatThread } from './components/thread'

const CreateComment = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/create-comment'
    ).then((mod) => mod.CreateComment),
  { ssr: false }
);

const StyledTab = styled(Tab)(({ theme }) => ({
  [`&.${tabClasses.root}`]: {
    minHeight: 24,
    padding: '0 12px',
    margin: '12px 0',
    [theme.breakpoints.up('md')]: {
      minWidth: 200
    }
  }
}));

const StyledChatContainer = styled(Card)(({ theme }) => ({
  maxWidth: '100%',
  justifyContent: 'center',
  [theme.breakpoints.up('md')]: {
    maxWidth: 'fit-content',
    maxHeight: 'fit-content'
  }
}));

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
          <StyledChatContainer>
            <TabList
              textColor="inherit"
              variant="standard"
              onChange={handleChange}
              indicatorColor="secondary"
              orientation={isMediumScreen ? 'vertical' : 'horizontal'}
            >
              <StyledTab
                disableRipple
                label={
                  <Typography
                    data-testid="community-feed-title"
                    variant="h6"
                    component="h1"
                  >
                    <Trans id="community.chat.tabs.general">General</Trans>
                  </Typography>
                }
                value={TabsEnum.General}
              />
              <StyledTab
                disableRipple
                label={
                  <Typography
                    data-testid="community-chat-title"
                    variant="h6"
                    component="h1"
                  >
                    <Trans id="community.chat.tabs.CHPC">CHPC</Trans>
                  </Typography>
                }
                value={TabsEnum.CHPC}
              />
              <StyledTab
                disableRipple
                label={
                  <Typography
                    data-testid="community-meetup-title"
                    variant="h6"
                    component="h1"
                  >
                    <Trans id="community.chat.tabs.ULTRA">ULTRA</Trans>
                  </Typography>
                }
                value={TabsEnum.ULTRA}
              />
            </TabList>
          </StyledChatContainer>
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
