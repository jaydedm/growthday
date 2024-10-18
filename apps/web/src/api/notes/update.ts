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
import { NotesInfiniteData } from './types';
import {
  searchNotesQueryKey
} from './query-options';
import { noteStore } from '@/stores/note-store';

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

      const query = noteStore.get.query();
      const filter = noteStore.get.filter();
      const pinned = noteStore.get.pinned();

      const searchQueryKey = searchNotesQueryKey(query, filter, pinned);

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: searchQueryKey });

      // update the search notes cache
      const previousSearchData = queryClient.getQueriesData({
        queryKey: searchQueryKey
      });
      previousSearchData.forEach(([queryKey, previousNotesData]) => {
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
      });
      return {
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
      // rollback search data cache update
      context?.previousSearchData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    }
  });
}
