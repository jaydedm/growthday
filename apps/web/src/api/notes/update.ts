import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  UpdateNoteInput,
  UpdateNoteMutationVariables
} from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { NoteItem } from './types';
import { NotesInfiniteData } from './types';
import {
  listNotesByEntityIdQueryKey,
  listNotesByOwnerQueryKey,
  searchNotesQueryKey,
  noteContentQueryKey
} from './query-options';

/**
 * A hook that returns a react query useMutation hook for updating a Note.
 */
export function useUpdateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async ({ input }) => {
      const response = await graphqlClient.models.Note.update({
        id: input.id,
        content: input.content as string,
        pinned: input.pinned as boolean | undefined,
        entityId: input.entityId as string | undefined,
        entityPosition: input.entityPosition,
        parentId: input.parentId,
        parentType: input.parentType,
        owner: input.owner
      });
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async (variables: UpdateNoteMutationVariables) => {
      const { input } = variables;
      const updatedNote: UpdateNoteInput = {
        ...input,
        entityPosition: input.entityPosition || 1
      };

      const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(
        variables.input.entityId!
      );

      const listByOwnerQueryKey = listNotesByOwnerQueryKey().slice(0, -1); // Return all queries data for list by owner
      const searchQueryKey = searchNotesQueryKey();
      const contentQueryKey = noteContentQueryKey(updatedNote.id);

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: listByEntityIdQueryKey });
      await queryClient.cancelQueries({ queryKey: listByOwnerQueryKey });
      await queryClient.cancelQueries({ queryKey: searchQueryKey });
      await queryClient.cancelQueries({ queryKey: contentQueryKey });

      // update list all notes by entity id cache
      const previousNotes = queryClient.getQueriesData({
        queryKey: listByEntityIdQueryKey
      });
      previousNotes.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData(queryKey, (old: NoteItem[]) =>
            old.map((note) => {
              return note.id === updatedNote.id ? updatedNote : note;
            })
          );
        }
      });

      // update list all notes by owner cache, check for pinned state in here.
      const previousAllNotes = queryClient.getQueriesData<NoteItem[]>({
        queryKey: listByOwnerQueryKey
      }) as [[ReturnType<typeof listNotesByOwnerQueryKey>, NoteItem[]]];

      previousAllNotes.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData(queryKey, (old: NoteItem[]) => {
            const shouldCheckForPinned = queryKey[1].filter?.pinned?.eq;
            // if this query is not the pinned one, update and return notes
            if (!shouldCheckForPinned) {
              return old.map((note) =>
                note.id === updatedNote.id ? { ...note, ...updatedNote } : note
              );
            }

            // Check if the current note exists in pinned filter query data
            const existingNoteIndex = old.findIndex(
              (note) => note.id === updatedNote.id
            );

            // If new note is pinned now, check if exists.
            // - If exists, update pinned status
            // - If doesn't exists, add the entry
            if (updatedNote.pinned) {
              if (existingNoteIndex > -1) {
                old[existingNoteIndex] = {
                  ...old[existingNoteIndex],
                  ...(updatedNote as NoteItem)
                };
              } else {
                old = [updatedNote as NoteItem, ...old];
              }
              return old;
            }

            // If updated note is not pinned, filter and return
            if (existingNoteIndex > -1 && !updatedNote.pinned) {
              return old.filter((note) => note.id !== updatedNote.id);
            }

            // If note is not found, and not pinned, just return existing state
            return old;
          });
        }
      });

      // update note content cache
      const previousNoteContentData = queryClient.getQueriesData<string>({
        queryKey: contentQueryKey
      });
      previousNoteContentData.forEach(([queryKey, previousNoteContent]) => {
        if (previousNoteContent) {
          queryClient.setQueryData(queryKey, updatedNote.content);
        }
      });
      // update the search notes cache
      const previousSearchData = queryClient.getQueriesData({
        queryKey: searchQueryKey
      });
      previousSearchData.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData<NotesInfiniteData>(queryKey, () => {
            return produce(
              (previousNotesData ?? {}) as NotesInfiniteData,
              (draft) => {
                draft?.pages?.forEach((page) => {
                  page.notes?.forEach((note) => {
                    if (note && updatedNote && note.id === updatedNote.id) {
                      assign(note, updatedNote);
                    }
                  });
                });
              }
            );
          });
        }
      });
      return {
        previousNotes,
        previousAllNotes,
        previousNoteContentData,
        previousSearchData
      };
    },
    onError: (error, updatedNote, context) => {
      console.error('Error updating note: ', error, updatedNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'note.errors.update',
          message: 'Error updating note. Please try again later!'
        })
      );
      context?.previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      context?.previousAllNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      // rollback note content cache update
      context?.previousNoteContentData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      // rollback search data cache update
      context?.previousSearchData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    }
  });
}
