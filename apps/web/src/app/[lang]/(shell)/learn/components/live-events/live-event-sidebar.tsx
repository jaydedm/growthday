'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { useOnUpdateEntity } from '@/api/entities/use-on-update-entity';
import { Trans } from '@lingui/macro';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { useTheme } from '@mui/material';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import dynamic from 'next/dynamic';
import { SyntheticEvent, useEffect, useState } from 'react';

const EntityNote = dynamic(
  () => import('../notes/entity-note').then((mod) => mod.EntityNote),
  {
    ssr: false
  }
);

const LiveChat = dynamic(
  () => import('../event-chat/chat').then((mod) => mod.LiveChat),
  {
    ssr: false
  }
);

export type LiveEventSidebarProps = {
  entity: EntityItem | ParentEntityItem;
};

enum LiveEventTabsEnum {
  NOTES = 'notes',
  CHAT = 'chat'
}

/**
 * The right sidebar for live events.
 */
export function LiveEventSidebar({ entity }: LiveEventSidebarProps) {
  const theme = useTheme();
  const { data: event } = useGetEntity({ id: entity?.id });
  const [currentTab, setCurrentTab] = useState<LiveEventTabsEnum>(
    event && (event.liveState === 'LIVE' || event?.liveState === 'ENDED') 
      ? LiveEventTabsEnum.CHAT
      : LiveEventTabsEnum.NOTES
  );

  const handleChange = (event: SyntheticEvent, newValue: LiveEventTabsEnum) => {
    setCurrentTab(newValue);
  };

  useOnUpdateEntity({
    id: entity?.id
  });

  useEffect(() => {
    if (currentTab === LiveEventTabsEnum.CHAT 
      && !(event?.liveState === 'LIVE' || event?.liveState === 'ENDED')) {
      setCurrentTab(LiveEventTabsEnum.NOTES);
    }
  }, [event?.liveState, currentTab]);

  return (
    <TabContext value={currentTab}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          position: 'sticky',
          top: 0,
          backgroundColor: 'var(--mui-palette-background-paper)',
          backgroundImage: 'var(--mui-overlays-1)',
          zIndex: 1
        }}
      >
        <TabList
          onChange={handleChange}
          TabIndicatorProps={{
            style: {
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? theme.palette.secondary.main
                  : theme.palette.primary.main
            }
          }}
        >
          {event && (event.liveState === 'LIVE' || event?.liveState === 'ENDED') && (
            <Tab
              label={<Trans id="learn.tabChat">Chat</Trans>}
              sx={{
                '&.Mui-selected': {
                  color: theme.palette.text.primary
                }
              }}
              value={LiveEventTabsEnum.CHAT}
            />
          )}
          <Tab
            label={<Trans id="learn.tabNotes">Notes</Trans>}
            sx={{
              '&.Mui-selected': {
                color: theme.palette.text.primary
              }
            }}
            value={LiveEventTabsEnum.NOTES}
          />
        </TabList>
      </Box>

      <TabPanel sx={{ p: 0 }} value={LiveEventTabsEnum.NOTES}>
        <EntityNote fill entity={entity} />
      </TabPanel>
      <TabPanel sx={{ p: 0 }} value={LiveEventTabsEnum.CHAT}>
        <LiveChat />
      </TabPanel>
    </TabContext>
  );
}
