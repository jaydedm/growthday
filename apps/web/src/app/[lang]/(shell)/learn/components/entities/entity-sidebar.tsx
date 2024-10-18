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
import { CommentParentType, EntityType } from '@/__generated__/API';

const EntityOutline = dynamic(
  () => import('../outline/entity-outline').then((mod) => mod.EntityOutline),
  {
    ssr: false
  }
);

const EntityComments = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/entity-comments'
    ).then((mod) => mod.EntityComments),
  {
    ssr: false
  }
);

const CreateComment = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/learn/components/comments/create-comment'
    ).then((mod) => mod.CreateComment),
  { ssr: false }
);

const EntityNote = dynamic(
  () => import('../notes/entity-note').then((mod) => mod.EntityNote),
  {
    ssr: false
  }
);

export type EntitySidebarProps = {
  parentEntity?: ParentEntityItem;
  entity: EntityItem | ParentEntityItem;
};

enum EntityTabsEnum {
  Outline = 'outline',
  Notes = 'notes',
  Comments = 'comments'
}

export function EntitySidebar({ entity, parentEntity }: EntitySidebarProps) {
  const hasOutline = Boolean(
    parentEntity?.entityType === EntityType.COURSE &&
      parentEntity?.children?.entities?.length
  );

  const [value, setValue] = useState<EntityTabsEnum>(
    hasOutline ? EntityTabsEnum.Outline : EntityTabsEnum.Notes
  );

  const handleChange = (event: SyntheticEvent, newValue: EntityTabsEnum) => {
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
              value={EntityTabsEnum.Outline}
            />
          )}
          <Tab
            label={<Trans id="learn.tabNotes">Notes</Trans>}
            value={EntityTabsEnum.Notes}
          />
          <Tab
            label={<Trans id="learn.tabComments">Comments</Trans>}
            value={EntityTabsEnum.Comments}
          />
        </TabList>
      </Box>
      {hasOutline && parentEntity && (
        <TabPanel sx={{ p: 0 }} value={EntityTabsEnum.Outline}>
          <EntityOutline parentEntity={parentEntity} />
        </TabPanel>
      )}
      <TabPanel sx={{ p: 0 }} value={EntityTabsEnum.Notes}>
        <EntityNote fill entity={entity} />
      </TabPanel>
      <TabPanel sx={{ p: 2 }} value={EntityTabsEnum.Comments}>
        <EntityComments
          threadId={entity.slugId}
          parentType={CommentParentType.ENTITY}
          parentId={entity.slugId}
          enableImageUpload={entity.entityType === EntityType.CHALLENGE}
        >
          <CreateComment
            parentType={CommentParentType.ENTITY}
            parentId={entity.slugId}
            showAvatar={false}
            // Enable images for challenge comments
            enableImageUpload={entity.entityType === EntityType.CHALLENGE}
          />
        </EntityComments>
      </TabPanel>
    </TabContext>
  );
}
