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
import Stack from '@mui/material/Stack';
import { styled, useTheme } from '@mui/material/styles';
import Tab, { tabClasses } from '@mui/material/Tab';
import Typography from '@mui/material/Typography';
import dynamic from 'next/dynamic';
import { SyntheticEvent, useCallback, useState } from 'react';

const CreateComment = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/create-comment'
    ).then((mod) => mod.CreateComment),
  { ssr: false }
);

const UnsubscribeView = dynamic(
  () =>
    import('./components/unsubscribe-view').then((mod) => mod.UnsubscribeView),
  { ssr: false }
);

enum TabsEntityId {
  General = 'general-community-chat',
  CHPC = 'chpc-community-chat',
  ULTRA = 'ultra-community-chat'
}

enum TabsEnum {
  General = 'General',
  CHPC = 'CHPC',
  ULTRA = 'ULTRA'
}

const StyledTab = styled(Tab)(({ theme }) => ({
  [`&.${tabClasses.root}`]: {
    minHeight: 24,
    padding: '0 12px',
    margin: '12px 0',
    [theme.breakpoints.up('sm')]: {
      minWidth: 200
    }
  }
}));

const StyledChatContainer = styled(Card)(({ theme }) => ({
  maxWidth: '100%',
  justifyContent: 'center',
  [theme.breakpoints.up('sm')]: {
    maxWidth: 'fit-content',
    maxHeight: 'fit-content'
  }
}));

export default function ChatPage({}) {
  const muiTheme = useTheme();
  const belowLgBreakpoint = useMediaQuery(muiTheme.breakpoints.up('sm'));

  const [selectedTab, setSelectedTab] = useState<TabsEnum>(TabsEnum.General);

  const handleChange = useCallback((_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setSelectedTab(newValue);
    }
  }, []);

  return (
    <TabContext value={selectedTab}>
      <Stack direction={belowLgBreakpoint ? 'row' : 'column'}>
        <StyledChatContainer>
          <TabList
            textColor="inherit"
            variant="standard"
            onChange={handleChange}
            indicatorColor="secondary"
            orientation={belowLgBreakpoint ? 'vertical' : 'horizontal'}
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
        <Stack
          sx={{
            flexDirection: 'column',
            display: 'flex',
            width: '100%',
            gap: 1
          }}
        >
          <Box sx={{}}>
            <TabPanel value={TabsEnum.General}>
              <Card
                sx={{
                  padding: '1rem',
                  marginBottom: '2rem'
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
              <UnsubscribeView chatTitle={TabsEnum.CHPC} />
            </TabPanel>
            <TabPanel value={TabsEnum.ULTRA}>
              <UnsubscribeView chatTitle={TabsEnum.ULTRA} />
            </TabPanel>
          </Box>
        </Stack>
      </Stack>
    </TabContext>
  );
}
