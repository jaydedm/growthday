import {
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { snackbarStore } from '@/stores/snackbar-store';
import { UpdateNoteInput, UpdateNoteMutationVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { NoteItem } from './types';
import { getListAllNotesByOwnerQueryVariables } from './list';
import { searchNotesQueryKey } from './search';
import { NotesInfiniteData } from './types';

// update note, with single variable query key update
export function useUpdateNote() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (variables: UpdateNoteMutationVariables) => {
      const response = await graphqlClient.models.Note.update(variables.input as any);
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (variables: UpdateNoteMutationVariables) => {
      const { input } = variables;
      const updatedNote: UpdateNoteInput = {
        ...input,
        entityPosition: input.entityPosition || 1
      };
      // update list all notes by entity id cache
      const listAllByEntityIdQueryKey = ['ListAllNotesByEntityId', { entityId: input.entityId }];
      const previousNotes = queryClient.getQueriesData({ queryKey: listAllByEntityIdQueryKey });
      previousNotes.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData(queryKey, (old: NoteItem[]) => old.map(note => note.id === updatedNote.id ? updatedNote : note ));
        }
      });
      // update list all notes by owner cache
      const listAllByOwnerQueryVariables = getListAllNotesByOwnerQueryVariables();
      const listAllByOwnerQueryKey = ['ListAllNotesByOwner', listAllByOwnerQueryVariables];
      const previousAllNotes = queryClient.getQueriesData({ queryKey: listAllByOwnerQueryKey });
      previousAllNotes.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData(queryKey, (old: NoteItem[]) => old.map(note => note.id === updatedNote.id ? updatedNote : note ));
        }
      });
      // update note content cache
      const noteContentQueryKey = ['GetNoteContent', { id: updatedNote.id }];
      const previousNoteContentData = queryClient.getQueriesData<string>({ queryKey: noteContentQueryKey });
      previousNoteContentData.forEach(([queryKey, previousNoteContent]) => {
        if (previousNoteContent) {
          queryClient.setQueryData(queryKey, updatedNote.content);
        }
      });
      // update the search notes cache
      const searchQueryKey = searchNotesQueryKey();
      const previousSearchData = queryClient.getQueriesData({ queryKey: searchQueryKey });
      previousSearchData.forEach(([queryKey, previousNotesData]) => {
        if (previousNotesData) {
          queryClient.setQueryData<NotesInfiniteData>(queryKey, () => {
            return produce(
              (previousNotesData ?? {}) as NotesInfiniteData,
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
      return { previousNotes, previousAllNotes, previousNoteContentData, previousSearchData };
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
      context?.previousNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      context?.previousAllNotes.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      // rollback note content cache update
      context?.previousNoteContentData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
      // rollback search data cache update
      context?.previousSearchData.forEach(([queryKey, noteData]) => {
        if (noteData) {
          queryClient.setQueryData(queryKey, noteData);
        }
      });
    },
    onSettled: (data, error, variables) => {
      // reconcile note entries in media notes
      const listAllByEntityIdQueryKey = ['ListAllNotesByEntityId', { entityId: variables.input.entityId }];
      queryClient.invalidateQueries({ queryKey: listAllByEntityIdQueryKey });
      
      // reconcile note list
      const listAllByOwnerQueryVariables = getListAllNotesByOwnerQueryVariables();
      const listAllByOwnerQueryKey = ['ListAllNotesByOwner', listAllByOwnerQueryVariables];
      queryClient.invalidateQueries({ queryKey: listAllByOwnerQueryKey });

      // reconcile note content
      const noteContentQueryKey = ['GetNoteContent', { id: variables.input.id }];
      queryClient.invalidateQueries({ queryKey: noteContentQueryKey });

      // reconcole note search
      const searchQueryKey = searchNotesQueryKey();
      queryClient.invalidateQueries({ queryKey: searchQueryKey });
    }
  });
}
