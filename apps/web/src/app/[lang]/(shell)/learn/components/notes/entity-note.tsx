'use client';

import {
  EntityType,
  NoteParentType,
  NotePinnedState
} from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { useCreateNote } from '@/api/notes/create';
import { useGetNote } from '@/api/notes/get';
import { NoteItem } from '@/api/notes/types';
import { useUpdateNote } from '@/api/notes/update';
import { NoteEditor } from '@/app/[lang]/(shell)/notes/components/note-editor';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { authStore } from '@/stores/auth-store';
import { useCallback, useEffect, useRef } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

export type EntityNoteProps = {
  entity: EntityItem | ParentEntityItem;
  fill?: boolean;
};

/**
 * EntityNote Component: Displays and manages the notes for a specific entity.
 */
export function EntityNote({ entity, fill }: EntityNoteProps) {
  const userId = authStore.useTracked.userId();
  const { mutateAsync: createNote } = useCreateNote();
  const { mutateAsync: updateNote } = useUpdateNote();
  const editorRef = useRef<EditorRef>(null);

  // Fetch note data for the entity
  const { data: noteData, isLoading } = useGetNote({
    entityId: entity.slugId,
    parentId: entity.slugId
  });

  // Always keep the ref up-to-date with the latest note
  const noteRef = useUpdatedValue<NoteItem | null | undefined>(noteData);

  // Initialize the editor content once the note is loaded and editor is available
  useEffect(() => {
    const editor = editorRef.current?.editor;
    const noteContent = noteRef.current?.content;
    if (noteContent && editor && !isLoading) {
      setEditorContent(editor, noteContent);
    }
  }, [noteRef, isLoading]);

  /**
   * Handles the saving of notes (either creating or updating).
   */
  const handleSave = useCallback(
    async (newValue: string) => {
      if (!userId) return;

      const note = noteRef.current;
      const currentEditorContent = note?.content || '';

      // Only save if the new value is different from the current content
      if (newValue !== currentEditorContent) {
        try {
          if (note) {
            // Update existing note
            updateNote({
              content: newValue,
              entityId: note.entityId,
              parentId: note.parentId,
              parentType: note.parentType as NoteParentType,
              entityType: note.entityType as EntityType
            });
          } else if (newValue.length > 0) {
            // Create new note
            createNote({
              entityId: entity.slugId,
              entityType: entity.entityType as EntityType,
              parentId: entity.slugId,
              parentType: NoteParentType.ENTITY,
              content: newValue,
              pinnedState: NotePinnedState.UNPINNED
            });
          }
        } catch (error) {
          console.error('Error saving note:', error);
        }
      }
    },
    [userId, noteRef, updateNote, createNote, entity.slugId, entity.entityType]
  );

  // Memoized debounced handle change function
  const handleChange = useDebounceCallback(
    (newValue: string) => {
      handleSave(newValue);
    },
    1000, // 1-second debounce delay
    { maxWait: 5000 } // Save at most every 5 seconds while typing
  );

  return (
    <NoteEditor fill={fill} editorRef={editorRef} onChange={handleChange} />
  );
}
