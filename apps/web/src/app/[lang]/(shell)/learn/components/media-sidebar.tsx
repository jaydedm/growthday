'use client';

import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import { MediaOutline } from './media-outline';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import { GetEntityParentItem, GetEntityItem } from '../types';
import TabContext from '@mui/lab/TabContext';
import { SyntheticEvent, useState } from 'react';

const MediaNotes = dynamic(() => import('./media-notes'), {
  ssr: false,
});

const MediaComments = dynamic(() => import('./media-comments'), { ssr: false });

export type MediaSidebarProps = {
  parentMedia?: GetEntityParentItem;
  media: GetEntityItem;
};

enum MediaTabsEnum {
  Outline = 'outline',
  Notes = 'notes',
  Comments = 'comments',
}

export function MediaSidebar({ media, parentMedia }: MediaSidebarProps) {
  const hasOutline = (parentMedia?.children?.items?.length ?? 0) > 0;

  const [value, setValue] = useState<MediaTabsEnum>(
    hasOutline ? MediaTabsEnum.Outline : MediaTabsEnum.Notes
  );

  const handleChange = (event: SyntheticEvent, newValue: MediaTabsEnum) => {
    setValue(newValue);
  };

  return (
    <TabContext value={value}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          position: 'sticky',
          top: 0,
          backgroundColor: 'background.paper',
          zIndex: 1,
        }}
      >
        <TabList onChange={handleChange}>
          {hasOutline && parentMedia && (
            <Tab
              label={<Trans id="learn.tabOutline">Outline</Trans>}
              value={MediaTabsEnum.Outline}
            />
          )}
          <Tab
            label={<Trans id="learn.tabNotes">Notes</Trans>}
            value={MediaTabsEnum.Notes}
          />
          <Tab
            label={<Trans id="learn.tabComments">Comments</Trans>}
            value={MediaTabsEnum.Comments}
          />
        </TabList>
      </Box>
      {hasOutline && parentMedia && (
        <TabPanel sx={{ p: 0 }} value={MediaTabsEnum.Outline}>
          <MediaOutline media={media} parentMedia={parentMedia} />
        </TabPanel>
      )}
      <TabPanel sx={{ p: 0 }} value={MediaTabsEnum.Notes}>
        <MediaNotes entityId={media.id} parentReferenceId={parentMedia?.id} />
      </TabPanel>
      <TabPanel sx={{ p: 0 }} value={MediaTabsEnum.Comments}>
        <MediaComments entityId={parentMedia?.id || media.id} />
      </TabPanel>
    </TabContext>
  );
}
