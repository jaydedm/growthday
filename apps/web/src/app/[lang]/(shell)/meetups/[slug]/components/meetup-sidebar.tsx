'use client';

import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import { SyntheticEvent, useState } from 'react';
import { isMeetupLive } from '@/app/[lang]/(shell)/meetups/utils/meetup-state';
import { MeetupSelectedSet } from '../../api/get/query-options';
import { useStreamMeetup } from '../../api/get/get-client';
import { EntityType, NoteParentType } from '@/__generated__/API';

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
  Notes = 'notes'
}

function MeetupSidebarBase({ meetup }: MeetupSidebarBaseProps) {
  const [value, setValue] = useState<MeetupsTabEnum>(MeetupsTabEnum.Notes);

  const handleChange = (_: SyntheticEvent, newValue: MeetupsTabEnum) => {
    setValue(newValue);
  };

  const isLive = isMeetupLive(meetup);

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
          <Tab
            label={<Trans id="meetups.tabNotes">Notes</Trans>}
            value={MeetupsTabEnum.Notes}
          />
          {isLive && (
            <Tab
              label={<Trans id="meetups.tabComments">Chat</Trans>}
              value={MeetupsTabEnum.Chat}
            />
          )}
        </TabList>
      </Box>
      <TabPanel sx={{ p: 0 }} value={MeetupsTabEnum.Notes}>
        <NotesEditorWithApi
          parentType={NoteParentType.MEETUP}
          parentId={meetup.slugId}
          entityId=""
          entityType={EntityType.EVENT}
          fill
        />
      </TabPanel>
      {isLive && (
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
