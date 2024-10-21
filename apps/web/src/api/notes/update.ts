import { Note, UpdateNoteInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { noteStore } from '@/stores/note-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNoteQueryKey } from './get';
import { useSearchNotesQueryKey } from './search';
import { NotesInfiniteData, NoteItem } from './types';

export type UpdateNoteInputWithoutOwner = Omit<UpdateNoteInput, 'owner'>;

interface MutationContext {
  previousNote: [QueryKey, NoteItem | undefined][];
  previousNotes: [QueryKey, NotesInfiniteData | undefined][];
}

/**
 * Displays an error message to the user via snackbar.
 *
 * @param {Error} error - The error that occurred.
 * @param {string} message - The localized error message.
 */
function showErrorSnackbar(error: Error, message: string) {
  console.error('Error updating note:', error);
  snackbarStore.set.create('error', message);
}

/**
 * A hook that returns a React Query `useMutation` hook for updating a Note.
 *
 * @returns {UseMutationResult<NoteItem, Error, UpdateNoteInputWithoutOwner>}
 */
export function useUpdateNote() {
  const userId = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  const query = noteStore.use.query();
  const entityType = noteStore.use.filter();
  const isPinned = noteStore.use.pinned();
  const listQueryKey = useSearchNotesQueryKey(query, entityType, isPinned);

  return useMutation<NoteItem, Error, UpdateNoteInputWithoutOwner, MutationContext>(
    {
      mutationFn: async (input: UpdateNoteInputWithoutOwner): Promise<NoteItem> => {
        if (!userId) {
          throw new Error('User ID is required to update the note');
        }

        const response = await graphqlClient.models.Note.update({
          ...input,
          content: input.content as string,
          owner: userId
        });

        if (response.errors?.length) {
          const errorMessage = response.errors.map((e) => e.message).join(', ');
          throw new Error(errorMessage);
        }

        return response.data as NoteItem;
      },
      onMutate: async (variables: UpdateNoteInputWithoutOwner) => {
        const getQueryKey = getNoteQueryKey({
          entityId: variables.entityId,
          parentId: variables.parentId
        });

        const updatedNote: NoteItem = {
          ...variables,
          content: variables.content as string,
          owner: userId ?? '',
          updatedAt: new Date().toISOString()
        };

        const previousNote = queryClient.getQueriesData<Note>({ queryKey: getQueryKey });

        // Optimistically update the cache with the updated note
        queryClient.setQueryData<NoteItem>(getQueryKey, updatedNote);

        const previousNotes = queryClient.getQueriesData<NotesInfiniteData>({ queryKey: listQueryKey });
        previousNotes.forEach(([queryKey, previousNotesData]) => {
          if (previousNotesData) {
            queryClient.setQueryData<NotesInfiniteData>(queryKey, () => {
              return produce(
                (previousNotesData ?? {}) as NotesInfiniteData,
                (draft) => {
                  draft?.pages?.forEach((page) => {
                    page.notes?.forEach((note) => {
                      if (
                        note &&
                        updatedNote &&
                        note.entityId === updatedNote.entityId
                      ) {
                        assign(note, updatedNote);
                      }
                    });
                  });
                }
              );
            });
          }
        });
        
        return { previousNote, previousNotes };
      },
      onError: (
        error,
        variables,
        context
      ) => {
        showErrorSnackbar(
          error,
          i18n.t({
            id: 'note.errors.update',
            message: 'Error updating note. Please try again later!'
          })
        );

        // Rollback cache update if mutation fails
        context?.previousNote.forEach(([queryKey, notesData]) => {
          if (notesData) {
            queryClient.setQueryData(queryKey, notesData);
          }
        });

        context?.previousNotes.forEach(([queryKey, notesData]) => {
          if (notesData) {
            queryClient.setQueryData(queryKey, notesData);
          }
        });
      },
      onSettled: (
        data,
        error,
        variables: UpdateNoteInputWithoutOwner,
        context: MutationContext | undefined
      ) => {
        // Ensure query cache is up-to-date after mutation
        const getQueryKey = getNoteQueryKey({
          entityId: variables.entityId,
          parentId: variables.parentId
        });

        queryClient.invalidateQueries({ queryKey: getQueryKey });
        queryClient.invalidateQueries({ queryKey: listQueryKey });
      }
    }
  );
}
