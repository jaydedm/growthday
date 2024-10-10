'use client';

import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { useEffect, useRef } from 'react';
import { NoteEditor } from '@/app/[lang]/(shell)/notes/components/note-editor';
import { useListAllNotesByEntityId } from '@/api/notes/list';
import { useUpdateNote } from '@/api/notes/update';
import { useDebounceCallback } from 'usehooks-ts';
import {
  EntityType,
  ListNotesByEntityIdQueryVariables,
  NoteParentType
} from '@/__generated__/API';
import { useCreateNote } from '@/api/notes/create';
import dayjs from 'dayjs';
import { authStore } from '@/stores/auth-store';

export type EntityNoteProps = {
  entity: EntityItem | ParentEntityItem;
  fill?: boolean;
};

export function EntityNote({ entity, fill }: EntityNoteProps) {
  const editorRef = useRef<EditorRef>(null);

  const listNotesVariables: ListNotesByEntityIdQueryVariables = {
    entityId: entity.slugId
  };

  const { data: notes } = useListAllNotesByEntityId(listNotesVariables);
  const note = notes ? notes[0] : null;

  const { mutateAsync: createNote } = useCreateNote();
  const { mutateAsync: updateNote } = useUpdateNote();

  const handleChange = useDebounceCallback(async (newValue: string) => {
    const userId = authStore.get.userId();
    if (userId && note) {
      await updateNote({
        input: {
          ...note,
          content: newValue,
          entityId: note.entityId,
          parentType: note.parentType as NoteParentType,
          entityType: note.entityType as EntityType
        }
      });
      return;
    }

    if (userId && !note && newValue.length > 0) {
      await createNote({
        input: {
          owner: userId,
          createdAt: dayjs().toISOString(),
          entityId: entity.slugId,
          entityType: entity.entityType as EntityType,
          content: newValue,
          pinned: false
        }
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
    <>
      <NoteEditor
        fill={fill}
        editorRef={editorRef}
        value={note?.content}
        onChange={handleChange}
      />
    </>
  );
}
