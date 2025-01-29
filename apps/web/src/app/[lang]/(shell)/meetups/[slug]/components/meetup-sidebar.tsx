'use client';

import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import { SyntheticEvent, useEffect, useState } from 'react';
import { MeetupSelectedSet } from '../../api/get/query-options';
import { useStreamMeetup } from '../../api/get/get-client';
import { EntityType, NoteParentType } from '@/__generated__/API';
import { meetupsStore } from '../../store/meetups-store';

const RenderHTML = dynamic(
  () => import('@/libs/editor/html').then((mod) => mod.RenderHTML),
  { ssr: false }
);

const NotesEditorWithApi = dynamic(
  () =>
    import('../../../learn/components/notes/note-editor-with-api').then(
      (mod) => mod.NotesEditorWithApi
    ),
  {
    ssr: false
  }
);

const LiveChat = dynamic(
  () =>
    import('../../../learn/components/event-chat/chat').then(
      (mod) => mod.LiveChat
    ),
  {
    ssr: false
  }
);

type MeetupSidebarBaseProps = {
  meetup: MeetupSelectedSet;
};

enum MeetupsTabEnum {
  Chat = 'chat',
  Notes = 'notes',
  Agenda = 'agenda'
}

function MeetupSidebarBase({ meetup }: MeetupSidebarBaseProps) {
  const [value, setValue] = useState<MeetupsTabEnum>(MeetupsTabEnum.Notes);

  const handleChange = (_: SyntheticEvent, newValue: MeetupsTabEnum) => {
    setValue(newValue);
  };

  const isJoined = meetupsStore.useTracked.isJoined(meetup.slugId);

  useEffect(() => {
    if (!isJoined && value !== MeetupsTabEnum.Notes) {
      setValue(MeetupsTabEnum.Notes);
    }
  }, [isJoined, value]);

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
          {isJoined && (
            <Tab
              label={<Trans id="meetups.tabAgenda">Agenda</Trans>}
              value={MeetupsTabEnum.Agenda}
            />
          )}
          <Tab
            label={<Trans id="meetups.tabNotes">Notes</Trans>}
            value={MeetupsTabEnum.Notes}
          />
          {isJoined && (
            <Tab
              label={<Trans id="meetups.tabComments">Chat</Trans>}
              value={MeetupsTabEnum.Chat}
            />
          )}
        </TabList>
      </Box>
      {isJoined && (
        <TabPanel sx={{ px: 0, padding: '12px' }} value={MeetupsTabEnum.Agenda}>
          <RenderHTML>{meetup.agenda}</RenderHTML>
        </TabPanel>
      )}
      <TabPanel sx={{ p: 0 }} value={MeetupsTabEnum.Notes}>
        <NotesEditorWithApi
          parentType={NoteParentType.MEETUP}
          parentId={meetup.slugId}
          entityId=""
          entityType={EntityType.EVENT}
          fill
        />
      </TabPanel>
      {isJoined && (
        <TabPanel sx={{ p: 0 }} value={MeetupsTabEnum.Chat}>
          <LiveChat />
        </TabPanel>
      )}
    </TabContext>
  );
}

export type MeetupSidebarProps = {
  slug: string;
};

export function MeetupSidebar({ slug }: MeetupSidebarProps) {
  const { data: meetup } = useStreamMeetup(slug);

  if (!meetup) {
    return null;
  }

  return <MeetupSidebarBase meetup={meetup} />;
}
