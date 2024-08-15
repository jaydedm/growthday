'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import dynamic from 'next/dynamic';
import { Trans } from '@lingui/macro';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import { SyntheticEvent, useState } from 'react';

const EntityNote = dynamic(
  () => import('../notes/entity-note').then((mod) => mod.EntityNote),
  {
    ssr: false
  }
);

export type KeynoteSidebarProps = {
  parentEntity?: ParentEntityItem;
  entity: EntityItem | ParentEntityItem;
};

enum KeynoteTabsEnum {
  Notes = 'notes',
}

/**
 * The right sidebar for keynote events.
 */
export function KeynoteSidebar({ entity, parentEntity }: KeynoteSidebarProps) {

  const [value, setValue] = useState<KeynoteTabsEnum>(KeynoteTabsEnum.Notes);

  const handleChange = (event: SyntheticEvent, newValue: KeynoteTabsEnum) => {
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
          <Tab
            label={<Trans id="learn.tabNotes">Notes</Trans>}
            value={KeynoteTabsEnum.Notes}
          />
        </TabList>
      </Box>

      <TabPanel sx={{ p: 0 }} value={KeynoteTabsEnum.Notes}>
        <EntityNote fill entity={entity} />
      </TabPanel>

    </TabContext>
  );
}
