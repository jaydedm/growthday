'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLingui } from '@lingui/react';
import { v4 } from 'uuid';
import { produce } from 'immer';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { CreateNoteMutationVariables, CreateNoteInput } from '@/__generated__/API';
import { NoteItem } from './types';
import { snackbarStore } from '@/stores/snackbar-store';

export function useCreateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (
      variables: CreateNoteMutationVariables
    ) => {
      const { input } = variables;
      const newNote: CreateNoteInput = {
        ...input,
        id: input.id || v4(),
        entityPosition: 1
      };
      const response = await graphqlClient.models.Note.create(newNote as any);
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (
      variables: CreateNoteMutationVariables
    ) => {
      const { input } = variables;
      
      const newNote: CreateNoteInput = {
        ...input,
        id: input.id || v4(),
        entityPosition: input.entityPosition || 1
      };
      const listAllByEntityIdQueryKey = ['ListAllNotesByEntityId', { entityId: input.entityId }];
      const previousListAllData = queryClient.getQueriesData<NoteItem[]>({
        queryKey: listAllByEntityIdQueryKey
      });
      previousListAllData.forEach(([queryKey, previousNoteData]) => {
        if (previousNoteData) {
          queryClient.setQueryData(queryKey, () => {
            return produce(previousNoteData ?? {}, (draft) => {
              draft.push(newNote as NoteItem);
            });
          });
        }
      });
      return { previousListAllData }
    },
    onError: (error, variables, context) => {
      console.error('Error creating note: ', error, variables);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'note.errors.create',
          message: 'Error creating note. Please try again later!'
        })
      );
      context?.previousListAllData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
    onSettled: (data, error, variables, context) => {
      const listAllByEntityIdQueryKey = ['ListAllNotesByEntityId', { entityId: variables.input.entityId }];
      queryClient.invalidateQueries({
        queryKey: listAllByEntityIdQueryKey
      });
    }
  });
}