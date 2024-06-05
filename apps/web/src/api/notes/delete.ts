import { useMutation, QueryKey, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { NoteItem } from './types';

export function useDeleteNote(queryKey: QueryKey) {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  
  return useMutation({
    mutationFn: async (
      input: Parameters<typeof graphqlClient.models.Note.delete>[0]
    ) => {
      const response = await graphqlClient.models.Note.delete(input);
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData<NoteItem[]>(
        { queryKey }
      );
      previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData<NoteItem[]>(queryKey, () =>
            produce(noteData, (draft) => {
              draft.filter(note => note.id !== input.id);
            })
          );
        }
      });
      return { previousNotes };
    },
    onError: (error, newNote, context) => {
      console.error('Error deleting note: ', error, newNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'note.errors.delete',
          message: 'Error deleting note. Please try again later!',
        })
      );
      context?.previousNotes.forEach(([queryKey, previousNotes]) => {
        if (previousNotes) {
          queryClient.setQueryData(queryKey, previousNotes);
        }
      });
    },
    onSuccess: (deletedNote, _, context) => {
      if (!deletedNote) return;
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none',
      });
    },
  });
}