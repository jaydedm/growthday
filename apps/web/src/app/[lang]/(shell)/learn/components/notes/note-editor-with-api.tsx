import {
  NoteParentType,
  EntityType,
  NotePinnedState
} from '@/__generated__/API';
import { useCreateNote } from '@/api/notes/create';
import { Note, useGetNote } from '@/api/notes/get';
import { NoteItem } from '@/api/notes/types';
import { useUpdateNote } from '@/api/notes/update';
import { useUpdatedValue } from '@/hooks/use-updated-value';
import { EditorRef } from '@/libs/editor/types';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Skeleton } from '@mui/material';
import { useRef, useCallback } from 'react';
import { useDebounceCallback } from 'usehooks-ts';
import { fillHeight, NoteEditor } from '../../../notes/components/note-editor';

export type NotesEditorWithApiProps = {
  fill?: boolean;
} & Pick<Note, 'parentId' | 'parentType' | 'entityId' | 'entityType'>;

export function NotesEditorWithApi({
  fill,
  parentId,
  parentType,
  entityId,
  entityType
}: NotesEditorWithApiProps) {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const { mutateAsync: createNote } = useCreateNote();
  const { mutateAsync: updateNote } = useUpdateNote();
  const editorRef = useRef<EditorRef>(null);

  // Fetch note data for the entity
  const { data: noteData, isLoading } = useGetNote({
    entityId,
    parentId
  });

  // Always keep the ref up-to-date with the latest note
  const noteRef = useUpdatedValue<NoteItem | null | undefined>(noteData);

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
              entityId,
              entityType: entityType as EntityType,
              parentId,
              parentType: parentType as NoteParentType,
              content: newValue,
              pinnedState: NotePinnedState.UNPINNED
            });
          }
        } catch (error) {
          console.error('Error saving note:', error);
        }
      }
    },
    [
      createNote,
      entityId,
      entityType,
      noteRef,
      parentId,
      parentType,
      updateNote,
      userId
    ]
  );

  // Memoized debounced handle change function
  const handleChange = useDebounceCallback(
    (newValue: string) => {
      handleSave(newValue);
    },
    1000, // 1-second debounce delay
    { maxWait: 5000 } // Save at most every 5 seconds while typing
  );

  const skeletonHeight = fill ? fillHeight : 110;

  return (
    <>
      {isLoading && (
        <Skeleton
          variant="rectangular"
          width={'100%'}
          height={skeletonHeight}
        />
      )}
      {!isLoading && (
        <>
          <NoteEditor
            fill={fill}
            editorRef={editorRef}
            onChange={handleChange}
            value={noteData?.content || ''}
          />
        </>
      )}
    </>
  );
}
