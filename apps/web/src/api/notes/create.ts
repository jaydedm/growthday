'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLingui } from '@lingui/react';
import set from 'lodash-es/set';
import { v4 } from 'uuid';
import { produce } from 'immer';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  CreateNoteMutationVariables,
  CreateNoteInput
} from '@/__generated__/API';
import { NoteItem } from './types';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  listNotesByEntityIdQueryKey,
  searchNotesQueryKey
} from './query-options';
import { NotesInfiniteData } from './types';

/**
 * A hook that returns a react query useMutation hook for creating a new Note.
 */
export function useCreateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (variables: CreateNoteMutationVariables) => {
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
    onMutate: (variables: CreateNoteMutationVariables) => {
      const { input } = variables;

      const newNote: CreateNoteInput = {
        ...input,
        id: input.id || v4(),
        entityPosition: input.entityPosition || 1
      };

      // update list all notes by entity id cache
      const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(
        input.entityId
      );
      const previousListByEntityIdData = queryClient.getQueriesData<NoteItem[]>(
        {
          queryKey: listByEntityIdQueryKey
        }
      );
      previousListByEntityIdData.forEach(([queryKey, previousNoteData]) => {
        if (previousNoteData) {
          queryClient.setQueryData(queryKey, () => {
            return produce(previousNoteData ?? {}, (draft) => {
              draft.push(newNote as NoteItem);
            });
          });
        }
      });

      // update search notes cache
      const searchQueryKey = searchNotesQueryKey();
      const previousSearchData = queryClient.getQueriesData<NotesInfiniteData>({
        queryKey: searchQueryKey
      });
      previousSearchData.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData<NotesInfiniteData>(queryKey, () => {
            return produce(
              (previousNotesData ?? {}) as NotesInfiniteData,
              (draft) => {
                const existingNotes = draft?.pages?.[0]?.notes ?? [];
                set(draft, 'pages.0.notes', existingNotes);
                draft.pages[0].notes = [newNote as any, ...existingNotes];
              }
            );
          });
        }
      });
      return {
        previousListByEntityIdData,
        previousSearchData
      };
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
      context?.previousListByEntityIdData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      context?.previousSearchData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
    onSettled: (data, error, variables, context) => {
      const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(
        variables.input.entityId
      );
      queryClient.invalidateQueries({
        queryKey: listByEntityIdQueryKey
      });
    }
  });
}
