import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { noteStore } from '@/stores/note-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { searchNotesQueryKey } from './query-options';
import { NoteItem, NotesInfiniteData } from './types';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

type CustomDeleteNoteMutationVariables = {
  owner: string;
  entityId: string;
  parentId: string;
};

/**
 * A hook that returns a react query useMutation hook for deleting a Note.
 */
export function useDeleteNote() {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async ({
      owner,
      entityId,
      parentId
    }: CustomDeleteNoteMutationVariables) => {
      const response = await graphqlClient.models.Note.delete({
        owner,
        entityId,
        parentId
      });
      throwGraphqlError(response.errors);
      return response.data;
    },
    onMutate: async ({ owner, entityId, parentId }) => {
      const query = noteStore.get.query();
      const filter = noteStore.get.filter();
      const pinned = noteStore.get.pinned();

      const searchQueryKey = searchNotesQueryKey(
        query,
        userId ?? '',
        filter,
        pinned
      );

      await queryClient.cancelQueries({ queryKey: searchQueryKey });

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
                  page.notes = page.notes.filter(
                    (note) => note?.entityId !== entityId
                  );
                }
              });
            })
          );
        }
      });

      // Return a context object with the snapshotted value
      return {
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
      context?.previousSearchData.forEach(([queryKey, previousNotes]) => {
        if (previousNotes) {
          queryClient.setQueryData(queryKey, previousNotes);
        }
      });
    }
  });
}
