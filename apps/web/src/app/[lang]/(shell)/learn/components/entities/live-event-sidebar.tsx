'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import { SyntheticEvent, useEffect, useState } from 'react';
import { useOnUpdateEntity } from '@/api/entities/use-on-update-entity';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { LiveChat } from '../chat/chat';

const EntityNote = dynamic(
  () => import('../notes/entity-note').then((mod) => mod.EntityNote),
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
  const { data: event } = useGetEntity({ slugId: entity?.slugId });
  const [value, setValue] = useState<LiveEventTabsEnum>(
    event && event.liveState === 'LIVE'
      ? LiveEventTabsEnum.CHAT
      : LiveEventTabsEnum.NOTES
  );

  const handleChange = (event: SyntheticEvent, newValue: LiveEventTabsEnum) => {
    setValue(newValue);
  };

  useOnUpdateEntity({
    slugId: entity?.slugId
  });

  useEffect(() => {
    setValue(event && event.liveState === 'LIVE' ? LiveEventTabsEnum.CHAT : LiveEventTabsEnum.NOTES)
  }, [event]);

  return (
    <TabContext value={value}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          position: 'sticky',
          top: 0,
          backgroundColor: 'background.paper',
          zIndex: 1
        }}
      >
        <TabList onChange={handleChange}>
          {event && event.liveState === 'LIVE' && (
            <Tab
              label={<Trans id="learn.tabChat">Chat</Trans>}
              value={LiveEventTabsEnum.CHAT}
            />
          )}
          <Tab
            label={<Trans id="learn.tabNotes">Notes</Trans>}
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
