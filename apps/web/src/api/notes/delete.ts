import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { NoteItem } from './types';
import {
  listNotesByEntityIdQueryKey,
  listNotesByOwnerQueryKey,
  searchNotesQueryKey
} from './query-options';
import { NotesInfiniteData } from './types';

type CustomDeleteNoteMutationVariables = {
  id: string;
  entityId: string;
};

/**
 * A hook that returns a react query useMutation hook for deleting a Note.
 */
export function useDeleteNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async ({ id, entityId }: CustomDeleteNoteMutationVariables) => {
      const response = await graphqlClient.models.Note.delete({ id });
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: async ({ id, entityId }) => {
      const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(entityId);
      const listAllByOwnerQueryKey = listNotesByOwnerQueryKey();
      const searchQueryKey = searchNotesQueryKey();

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: listByEntityIdQueryKey });
      await queryClient.cancelQueries({ queryKey: listAllByOwnerQueryKey });
      await queryClient.cancelQueries({ queryKey: searchQueryKey });

      // Snapshot the previous notes by entity id values
      const previousNotesByEntityIdData = queryClient.getQueriesData<
        NoteItem[]
      >({
        queryKey: listByEntityIdQueryKey
      });

      // Optimistically update to the new value
      previousNotesByEntityIdData.forEach(([queryKey, previousNotes]) => {
        if (previousNotes) {
          const filteredNotes = previousNotes.filter(
            (note: NoteItem) => note.id !== id
          );
          queryClient.setQueryData(queryKey, filteredNotes);
        }
      });

      // Snapshot the previous notes by owner values
      const previousNotesData = queryClient.getQueriesData<NoteItem[]>({
        queryKey: listAllByOwnerQueryKey
      });

      // Optimistically update to the new value
      previousNotesData.forEach(([queryKey, previousNotes]) => {
        if (previousNotes) {
          const filteredNotes = previousNotes.filter(
            (note: NoteItem) => note.id !== id
          );
          queryClient.setQueryData(queryKey, filteredNotes);
        }
      });

      // Snapshot the previous notes by owner values
      const previousSearchData = queryClient.getQueriesData<NoteItem[]>({
        queryKey: searchQueryKey
      });

      // Optimistically update to the new value
      previousSearchData.forEach(([queryKey, searchData]) => {
        if (searchData) {
          queryClient.setQueryData<NotesInfiniteData>(queryKey, () =>
            produce(searchData as unknown as NotesInfiniteData, (draft) => {
              draft?.pages.forEach((page) => {
                if (page.notes) {
                  page.notes = page.notes.filter((note) => note?.id !== id);
                }
              });
            })
          );
        }
      });

      // Return a context object with the snapshotted value
      return {
        previousNotesByEntityIdData,
        previousNotesData,
        previousSearchData
      };
    },
    // If the mutation fails,
    // use the context returned from onMutate to roll back
    onError: (error, input, context) => {
      console.error('Error deleting note: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'note.errors.delete',
          message: 'Error deleting note. Please try again later!'
        })
      );
      context?.previousNotesByEntityIdData.forEach(
        ([queryKey, previousNotes]) => {
          if (previousNotes) {
            queryClient.setQueryData(queryKey, previousNotes);
          }
        }
      );
      context?.previousNotesData.forEach(([queryKey, previousNotes]) => {
        if (previousNotes) {
          queryClient.setQueryData(queryKey, previousNotes);
        }
      });
      context?.previousSearchData.forEach(([queryKey, previousNotes]) => {
        if (previousNotes) {
          queryClient.setQueryData(queryKey, previousNotes);
        }
      });
    },
    // Always refetch after error or success:
    onSettled: (data, error, variables) => {
      const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(
        variables.entityId
      );
      const listAllByOwnerQueryKey = listNotesByOwnerQueryKey();
      const searchQueryKey = searchNotesQueryKey();

      queryClient.invalidateQueries({ queryKey: listByEntityIdQueryKey });
      queryClient.invalidateQueries({ queryKey: listAllByOwnerQueryKey });
      queryClient.invalidateQueries({ queryKey: searchQueryKey });
    }
  });
}
