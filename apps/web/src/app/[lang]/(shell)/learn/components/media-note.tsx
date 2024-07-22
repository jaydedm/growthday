'use client';

import { EntityItem } from '@/api/entities/types';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { useEffect, useRef, LegacyRef } from 'react';
import { NoteEditor } from '../../notes/components/note-editor';
import { useListNotes } from '@/api/notes/list';
import { useDebounceCallback } from 'usehooks-ts';
import {
  EntityType,
  ListNoteByEntityIdAndEntityPositionQueryVariables
} from '@/__generated__/API';
import { listNotesByEntityQueryKey } from '@/api/notes/query-options';
import { useCreateNote } from '@/api/notes/create';
import { useUpdateNote } from '@/api/notes/update';

export type MediaNoteProps = {
  entity: EntityItem;
  fill?: boolean;
};

export default function MediaNote({ entity, fill }: MediaNoteProps) {
  const editorRef = useRef<EditorRef>(null);

  const listNotesVariables: ListNoteByEntityIdAndEntityPositionQueryVariables =
    {
      entityId: entity.slugId
    };
  const listNotesQueryKey = listNotesByEntityQueryKey(listNotesVariables);

  const { data: notes } = useListNotes(listNotesVariables);
  const note = notes ? notes[0] : null;

  const { mutateAsync: createNote } = useCreateNote(listNotesQueryKey);
  const { mutateAsync: updateNote } = useUpdateNote(listNotesQueryKey);

  const handleChange = useDebounceCallback(async (newValue: string) => {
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
        entityType: entity.entityType as EntityType,
        entityPosition: 0,
        content: newValue,
        pinned: false
      });
      return;
    }

    return;
  }, 1000);

  useEffect(() => {
    const editor = editorRef.current?.editor;
    if (editor) {
      const currentEditorContent = editor.getText().trim();
      if (!currentEditorContent) {
        setEditorContent(editor, note?.content);
      }
    }
  }, [note]);

  useEffect(() => () => handleChange.flush(), [handleChange]);

  return (
    <NoteEditor
      fill={fill}
      editorRef={editorRef}
      value={note?.content}
      onChange={handleChange}
    />
  );
}
