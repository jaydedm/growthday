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
  useQueryClient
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
};

export function useUpdateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const listQueryKey = listNotesQueryKey().slice(0, -1) as QueryKey;
  const { i18n } = useLingui();
  const listAllQueryKey = ['ListAllNotes'];

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Note.update>[0]
    ) {
      const noteCharacterLimit = 400 * 1000;
      if ((input.content?.length || 0) >= noteCharacterLimit) {
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'notes.errors.limit',
            message: 'Note has reached maximum size.'
          })
        );
      }
      const response = await graphqlClient.models.Note.update(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData<NotesInfiniteData>({
        queryKey: listQueryKey
      });
      updateNoteInQueryData(queryClient, previousNotes, input as NoteItem);
      // update the list all cache
      const previousListAllNotes = queryClient.getQueriesData<NoteItem[]>({
        queryKey: listAllQueryKey
      });
      previousListAllNotes.forEach(([queryKey, previousData]) => {
        if (previousData) {
          return produce(
            previousData as NoteItem[],
            (draft) => {
              draft.forEach((note) => {
                if (note && input && note.id === input.id) {
                  assign(note, input);
                }
              })
            }
          )
        }
      });
      return { previousNotes, previousListAllNotes };
    },
    onError: (error, updatedNote, context) => {
      console.error('Error updating journal: ', error, updatedNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'notes.errors.update',
          message: 'Error updating note. Please try again later!'
        })
      );
      context?.previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      context?.previousListAllNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
  });
}
