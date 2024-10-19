'use client';

import {
  EntityType,
  NoteParentType,
  NotePinnedState
} from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { useCreateNote } from '@/api/notes/create';
import { useGetNote } from '@/api/notes/get';
import { useUpdateNote } from '@/api/notes/update';
import { NoteEditor } from '@/app/[lang]/(shell)/notes/components/note-editor';
import { EditorRef } from '@/libs/editor/types';
import { setEditorContent } from '@/libs/editor/utils';
import { authStore } from '@/stores/auth-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

export type EntityNoteProps = {
  entity: EntityItem | ParentEntityItem;
  fill?: boolean;
};

/**
 * EntityNote Component: Displays and manages the notes for a specific entity.
 */
export async function EntityNote({ entity, fill }: EntityNoteProps) {
  const userId = authStore.useTracked.userId();
  const { mutateAsync: createNote } = useCreateNote();
  const { mutateAsync: updateNote } = useUpdateNote();
  const editorRef = useRef<EditorRef>(null);

  const { data: noteData } = useGetNote({
    entityId: entity.slugId,
    parentId: entity.slugId
  });

  const [note, setNote] = useState(noteData);
  const [currentContent, setCurrentContent] = useState('');
  const isInitialized = useRef(false);

  // Initialize the editor with the note once it is loaded.
  useEffect(() => {
    if (noteData && !isInitialized.current) {
      setNote(noteData);
      setCurrentContent(noteData.content || '');

      if (noteData?.content && editorRef.current?.editor) {
        const editor = editorRef.current.editor;
        const currentEditorContent = editor.getText().trim();
        if (!currentEditorContent) {
          setEditorContent(editor, noteData?.content);
        }
      }
      isInitialized.current = true;
    }
  }, [noteData]);

  /**
   * Handles the saving of notes (either creating or updating).
   */
  const handleSave = useCallback(
    async (newValue: string, note: any) => {
      if (!userId) return;

      try {
        if (note) {
          // Update existing note
          console.log('Updating Note...');
          const updatedNote = await updateNote({
            content: newValue,
            entityId: note.entityId,
            parentId: note.parentId,
            parentType: note.parentType as NoteParentType,
            entityType: note.entityType as EntityType
          });

          setNote({
            ...note,
            content: newValue,
            updatedAt: updatedNote.updatedAt
          });
        } else if (newValue.length > 0) {
          // Create new note
          console.log('Creating new note...');
          const newNote = await createNote({
            entityId: entity.slugId,
            entityType: entity.entityType as EntityType,
            parentId: entity.slugId,
            parentType: NoteParentType.ENTITY,
            content: newValue,
            pinnedState: NotePinnedState.UNPINNED
          });

          setNote({
            ...newNote,
            parentType: newNote.parentType as NoteParentType,
            entityType: newNote.entityType as EntityType,
            pinnedState: newNote.pinnedState as NotePinnedState,
            createdAt: newNote.createdAt as string
          });
        }
      } catch (error) {
        console.error('Error saving note:', error);
      }
    },
    [userId, createNote, updateNote, entity]
  );

  // Sync content changes and trigger save when necessary.
  useEffect(() => {
    if (note?.content !== currentContent && currentContent !== '') {
      handleSave(currentContent, note);
    }
  }, [currentContent, handleSave, note]);

  // Debounced handle change
  const handleChange = useDebounceCallback(
    (newValue: string) => {
      setCurrentContent(newValue);
    },
    1000 // 1 second debounce delay
  );

  return (
    <NoteEditor
      fill={fill}
      editorRef={editorRef}
      value={currentContent}
      onChange={handleChange}
    />
  );
}
