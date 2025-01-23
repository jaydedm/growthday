'use client';

import { CommentParentType } from '@/__generated__/API';
import { EntityComments } from '@/app/[lang]/(shell)/learn/components/comments/entity-comments';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Tab from '@mui/material/Tab';
import dynamic from 'next/dynamic';
import { SyntheticEvent, useCallback, useState } from 'react';
import { TabsEnum, TabsEntityId } from './components/thread';
import { ChatThread } from './components/thread';
import { TabNav } from '../../components/tab-nav';

const CreateComment = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/create-comment'
    ).then((mod) => mod.CreateComment),
  { ssr: false }
);

export function ChatTabs({
  isMobile,
  onChange
}: {
  isMobile?: boolean;
  onChange: (event: SyntheticEvent, newValue: TabsEnum) => void;
}) {
  return (
    <TabNav onChange={onChange} withBackground isHorizontal={isMobile}>
      <Tab
        label={<Trans id="community.chat.tabs.general">General</Trans>}
        value={TabsEnum.General}
      />
      <Tab
        label={<Trans id="community.chat.tabs.CHPC">CHPC</Trans>}
        value={TabsEnum.CHPC}
      />
      <Tab
        label={<Trans id="community.chat.tabs.ULTRA">ULTRA</Trans>}
        value={TabsEnum.ULTRA}
      />
    </TabNav>
  );
}

export default function ChatPage({}) {
  const [selectedTab, setSelectedTab] = useState<TabsEnum>(TabsEnum.General);

  const handleChange = useCallback((_: SyntheticEvent, newValue: TabsEnum) => {
    if (newValue) {
      setSelectedTab(newValue);
    }
  }, []);

  return (
    <TabContext value={selectedTab}>
      <Grid container gap={3} position={'relative'}>
        <Grid xs={12} lg={2.5} top={0}>
          {/*Rendering different versions of tabs for mobile vs desktop makes sure layout shift doesn't happen on server side*/}
          <Box display={{ xs: 'none', lg: 'block' }}>
            <ChatTabs onChange={handleChange} />
          </Box>
          <Box justifyContent="center" display={{ xs: 'flex', lg: 'none' }}>
            <ChatTabs onChange={handleChange} isMobile />
          </Box>
        </Grid>
        <Grid flex={1}>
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
