'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { NotesEditorWithApi } from './note-editor-with-api';
import { NoteParentType } from '@/__generated__/API';

export type EntityNoteProps = {
  entity: EntityItem | ParentEntityItem;
  fill?: boolean;
};

/**
 * EntityNote Component: Displays and manages the notes for a specific entity.
 */
export function EntityNote({ entity, fill }: EntityNoteProps) {
  return (
    <NotesEditorWithApi
      fill={fill}
      entityId={entity.id}
      parentId={entity.id}
      parentType={NoteParentType.ENTITY}
      entityType={entity.entityType}
    />
  );
}
