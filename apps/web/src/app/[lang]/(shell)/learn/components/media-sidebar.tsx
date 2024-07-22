'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import { MediaOutline } from './media-outline';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import { SyntheticEvent, useState } from 'react';
import { CommentParentType } from '@/__generated__/API';

const MediaNote = dynamic(() => import('./media-note'), {
  ssr: false
});
const MediaComments = dynamic(() => import('./media-comments'), {
  ssr: false
});

// const MediaComments = dynamic(() => import('./media-comments'), { ssr: false });

export type MediaSidebarProps = {
  parentEntity?: ParentEntityItem;
  entity: EntityItem;
};

enum MediaTabsEnum {
  Outline = 'outline',
  Notes = 'notes',
  Comments = 'comments'
}

export function MediaSidebar({ entity, parentEntity }: MediaSidebarProps) {
  const hasOutline = !!parentEntity?.children?.entities?.length;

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
          zIndex: 1
        }}
      >
        <TabList onChange={handleChange}>
          {hasOutline && parentEntity && (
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
      {hasOutline && parentEntity && (
        <TabPanel sx={{ p: 0 }} value={MediaTabsEnum.Outline}>
          <MediaOutline parentEntity={parentEntity} />
        </TabPanel>
      )}
      <TabPanel sx={{ p: 0 }} value={MediaTabsEnum.Notes}>
        <MediaNote fill entity={entity} />
      </TabPanel>
      <TabPanel sx={{ p: 2 }} value={MediaTabsEnum.Comments}>
        <MediaComments
          parentType={CommentParentType.ENTITY}
          parentId={entity.slugId}
        />
      </TabPanel>
    </TabContext>
  );
}
