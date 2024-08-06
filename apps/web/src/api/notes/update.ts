import {
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { snackbarStore } from '@/stores/snackbar-store';
import { UpdateNoteInput, UpdateNoteMutationVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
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
    mutationFn: async (variables: UpdateNoteMutationVariables) => {
      const response = await graphqlClient.models.Note.update(variables.input as any);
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
      
      const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(variables.input.entityId!);
      const listByOwnerQueryKey = listNotesByOwnerQueryKey();
      const searchQueryKey = searchNotesQueryKey();
      const contentQueryKey = noteContentQueryKey(updatedNote.id);

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: listByEntityIdQueryKey });
      await queryClient.cancelQueries({ queryKey: listByOwnerQueryKey });
      await queryClient.cancelQueries({ queryKey: searchQueryKey });
      await queryClient.cancelQueries({ queryKey: contentQueryKey });

      // update list all notes by entity id cache
      const previousNotes = queryClient.getQueriesData({ queryKey: listByEntityIdQueryKey });
      previousNotes.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData(queryKey, (old: NoteItem[]) => old.map(note => note.id === updatedNote.id ? updatedNote : note ));
        }
      });
      // update list all notes by owner cache
      const previousAllNotes = queryClient.getQueriesData({ queryKey: listByOwnerQueryKey });
      previousAllNotes.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData(queryKey, (old: NoteItem[]) => old.map(note => note.id === updatedNote.id ? updatedNote : note ));
        }
      });
      // update note content cache
      const previousNoteContentData = queryClient.getQueriesData<string>({ queryKey: contentQueryKey });
      previousNoteContentData.forEach(([queryKey, previousNoteContent]) => {
        if (previousNoteContent) {
          queryClient.setQueryData(queryKey, updatedNote.content);
        }
      });
      // update the search notes cache
      const previousSearchData = queryClient.getQueriesData({ queryKey: searchQueryKey });
      previousSearchData.forEach(([queryKey, previousNotesData]) => {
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
                      note.id === updatedNote.id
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
      return { previousNotes, previousAllNotes, previousNoteContentData, previousSearchData };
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
    },
  });
}
