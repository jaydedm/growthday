import { useMutation, QueryKey, useQueryClient } from '@tanstack/react-query';
import { v4 } from 'uuid';
import { produce } from 'immer';
import set from 'lodash-es/set';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { listNotesByEntityQueryKey } from './query-options';
import { CreateNoteInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { NoteItem } from './types';

export function useCreateNote(queryKey: QueryKey) {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  
  return useMutation({
    mutationFn: async (variables: CreateNoteInput) => {
      const response = await graphqlClient.models.Note.create({
        ...variables,
        id: variables.id as any,
        owner: variables.owner as any,
        entityPosition: variables.entityPosition as any
      });
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData<NoteItem[]>(
        { queryKey }
      );
      const newNote = {
        ...input,
        id: v4(),
      } as NoteItem;
      previousNotes.forEach(([queryKey, previousNoteData]) => {
        if (previousNoteData) {
          queryClient.setQueryData(queryKey, () => {
            return produce(
              (previousNoteData ?? {}),
              (draft) => {
                draft[0] = newNote;
              }
            );
          });
        }
      });
      return { previousNotes };
    },
    onError: (error, newNote, context) => {
      console.error('Error creating note: ', error, newNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'note.errors.create',
          message: 'Error creating note. Please try again later!',
        })
      );
      context?.previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
    onSuccess: (newNote, _, context) => {
      if (!newNote) return;
      queryClient.invalidateQueries({
        queryKey
      });
    },
  });
}