'use client';

import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { NotesInfiniteData } from '../types';
import { produce } from 'immer';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { listNotesQueryKey } from './query-options';
import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';

export function useDeleteNote() {
  const { i18n } = useLingui();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const queryKey = listNotesQueryKey().slice(0, -1) as QueryKey;

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Note.delete>[0]
    ) {
      const response = await graphqlClient.models.Note.delete(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData<NotesInfiniteData>(
        { queryKey }
      );

      previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData<NotesInfiniteData>(queryKey, () =>
            produce(noteData, (draft) => {
              draft?.pages.forEach((page) => {
                if (page.notes) {
                  page.notes = page.notes.filter(
                    (note) => note?.id !== input.id
                  );
                }
              });
            })
          );
        }
      });

      return { previousNotes };
    },
    onError: (error, deletedNote, context) => {
      console.error('Error deleting note: ', error, deletedNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'notes.errors.delete',
          message: 'Error deleting note. Please try again later!',
        })
      );
      context?.previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none',
      });
    },
  });
}
