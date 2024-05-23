'use client';

import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { NoteItem, NotesInfiniteData } from '../types';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { listNotesQueryKey } from './query-options';
import {
  QueryClient,
  QueryKey,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

const updateNoteInQueryData = (
  queryClient: QueryClient,
  previousNotes: [QueryKey, NotesInfiniteData | undefined][],
  updatedNote: NoteItem
) => {
  previousNotes.forEach(([queryKey, previousNoteData]) => {
    if (previousNoteData) {
      queryClient.setQueryData<NotesInfiniteData>(queryKey, () => {
        return produce(
          (previousNoteData ?? {}) as NotesInfiniteData,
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
};

export function useUpdateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const queryKey = listNotesQueryKey().slice(0, -1) as QueryKey;
  const { i18n } = useLingui();

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Note.update>[0]
    ) {
      const response = await graphqlClient.models.Note.update(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData<NotesInfiniteData>(
        { queryKey }
      );
      updateNoteInQueryData(
        queryClient,
        previousNotes,
        input as NoteItem
      );
      return { previousNotes };
    },
    onError: (error, updatedNote, context) => {
      console.error('Error updating journal: ', error, updatedNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'notes.errors.update',
          message: 'Error updating note. Please try again later!',
        })
      );
      context?.previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
    onSuccess: (updatedNote, _, context) => {
      if (!updatedNote) return;
      updateNoteInQueryData(
        queryClient,
        context.previousNotes,
        updatedNote as NoteItem
      );
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none',
      });
    },
  });
}
