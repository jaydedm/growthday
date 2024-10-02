'use client';

import { usePathname } from 'next/navigation';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';
import styled from '@mui/material/styles/styled';
import Tab from '@mui/material/Tab'
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';

enum TabsEnum {
  Feed = 'feed',
  Chat = 'chat',
  Meetups = 'meetups'
}

const TabContainer = styled(Box)(({ theme }) => ({
  bgcolor: 'background.paper',
  justifyContent: 'center',
  display: 'flex',
}));

export function CommunityTabs({

}) {
  const pathname = usePathname();
  const activeTab = pathname.split('/').pop() || TabsEnum.Feed;

  return (
    <TabContainer sx={{ justifyContent: 'center', display: 'flex', backgroundColor: 'white', }}>
      <Tabs
        textColor="inherit"
        variant="fullWidth"
        indicatorColor="secondary"
        sx={{ maxWidth: '1200px' }}
        value={activeTab}
      >
        <Tab
          disableRipple
          href="/community/feed"
          label={
            <Typography data-testid="community-feed-title" variant="h6" component="h1">
              <Trans id="community.feed">Feed</Trans>
            </Typography>
          }
          value={TabsEnum.Feed}
        />
        <Tab
          disableRipple
          href="/community/chat"
          label={
            <Typography data-testid="community-chat-title" variant="h6" component="h1">
              <Trans id="community.chat.title">Chat</Trans>
            </Typography>

          }
          value={TabsEnum.Chat}
        />
        <Tab
          disableRipple
          href="/community/meetup"
          label={
            <Typography data-testid="community-meetup-title" variant="h6" component="h1">
              <Trans id="community.meetups">Meetups</Trans>
            </Typography>
          }
          value={TabsEnum.Meetups}
        />
      </Tabs>
    </TabContainer>
  );
}
