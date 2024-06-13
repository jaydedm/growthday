'use client'

import { useEffect, useRef, LegacyRef } from 'react';
import { NoteEditor } from './note-editor';
import { MDXEditorMethods } from '@mdxeditor/editor';
import { useListNotes } from '@/api/notes/list';
import { useDebounceCallback } from 'usehooks-ts';
import {
  EntityType,
  ListNoteByEntityIdAndEntityPositionQueryVariables
} from '@/__generated__/API';
import { listNotesByEntityQueryKey } from '@/api/notes/query-options';
import { useCreateNote } from '@/api/notes/create';
import { useUpdateNote } from '@/api/notes/update';
import { EntityItem } from '@/api/entities/types';

export type DailyFireNoteProps = {
  entity: EntityItem
}

export default function DailyFireNote({ entity }: DailyFireNoteProps) {
  const editorRef = useRef<MDXEditorMethods>();

  const listNotesVariables: ListNoteByEntityIdAndEntityPositionQueryVariables = {
    entityId: entity.slugId
  };
  const listNotesQueryKey = listNotesByEntityQueryKey(listNotesVariables);
 
  const { data: notes } = useListNotes(listNotesVariables);
  const note = notes ? notes[0] : null;

  const { mutateAsync: createNote } = useCreateNote(listNotesQueryKey);
  const { mutateAsync: updateNote } = useUpdateNote(listNotesQueryKey);

  const handleChange = useDebounceCallback(
    async (newValue: string) => {
      if (note) {
        await updateNote({
          ...note,
          content: newValue
        } as any);
        return;
      }

      if (!note && newValue.length > 0) {
        await createNote({
          entityId: entity.slugId,
          entityType: EntityType.DAILYFIRE,
          entityPosition: 0,
          content: newValue,
          pinned: false
        });
        return;
      }

      return;
    },
    1000
  );

  useEffect(() => {
    if (editorRef.current) {
      const currentEditorContent = editorRef.current.getMarkdown();
      if (!currentEditorContent) {
        editorRef.current.setMarkdown(note?.content || '');
      }
    }
  }, [note]);

  useEffect(() => () => handleChange.flush(), [handleChange]);

  return (
    <>
      <NoteEditor
        editorRef={editorRef as LegacyRef<MDXEditorMethods>}
        value={note?.content}
        onChange={handleChange}
        containerSx={{ paddingX: '24px', minHeight: 'auto', maxHeight: 'auto' }}
      />
    </>
  )
}