'use client';

import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useLingui } from '@lingui/react';
import {
  QueryClient,
  QueryKey,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { produce } from 'immer';
import set from 'lodash-es/set';
import { v4 } from 'uuid';
import { NoteItem, NotesInfiniteData } from '../types';
import { listNotesQueryKey } from './query-options';

const addNoteToQueryData = (
  queryClient: QueryClient,
  previousNotes: [QueryKey, NotesInfiniteData | undefined][],
  newNote: NoteItem
) => {
  previousNotes.forEach(([queryKey, previousNoteData]) => {
    if (previousNoteData) {
      queryClient.setQueryData<NotesInfiniteData>(queryKey, () => {
        return produce(
          (previousNoteData ?? {}) as NotesInfiniteData,
          (draft) => {
            const existingNotes = draft?.pages?.[0]?.notes ?? [];
            set(draft, 'pages.0.notes', existingNotes);
            draft.pages[0].notes = [newNote, ...existingNotes];
          }
        );
      });
    }
  });
};

export function useCreateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const queryKey = listNotesQueryKey().slice(0, -1) as QueryKey;
  const { i18n } = useLingui();
  const listAllQueryKey = ['ListAllNotes'];

  return useMutation({
    async mutationFn(
      input: Parameters<typeof graphqlClient.models.Note.create>[0]
    ) {
      const response = await graphqlClient.models.Note.create(input);
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData<NotesInfiniteData>({
        queryKey
      });
      const newNote = {
        ...input,
        id: v4()
      } as NoteItem;
      addNoteToQueryData(queryClient, previousNotes, newNote);

      // update the list all cache
      const previousListAllNotes = queryClient.getQueriesData<NoteItem[]>({
        queryKey: listAllQueryKey
      });
      previousListAllNotes.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            return produce(previousData ?? {}, (draft) => {
              draft.push(newNote);
            });
          });
        }
      });
      return { previousNotes, previousListAllNotes };
    },
    onError: (error, newNote, context) => {
      console.error('Error creating note: ', error, newNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'notes.errors.create',
          message: 'Error creating note. Please try again later!'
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
    onSuccess: (newNote, _, context) => {
      if (!newNote) return;
      // addNoteToQueryData(
      //   queryClient,
      //   context.previousNotes,
      //   newNote as NoteItem
      // );
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none'
      });
    }
  });
}
