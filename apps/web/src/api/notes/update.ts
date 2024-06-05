import { useMutation, QueryKey, useQueryClient, QueryClient } from '@tanstack/react-query';
import { v4 } from 'uuid';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import assign from 'lodash-es/assign';
import { snackbarStore } from '@/stores/snackbar-store';
import { EntityType, UpdateNoteInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { NoteItem } from './types';

const updateNoteInQueryData = (
  queryClient: QueryClient,
  previousNotes: [QueryKey, NoteItem[]][],
  updatedNote: NoteItem
) => {
  previousNotes.forEach(([queryKey, previousNoteData]) => {
    if (previousNoteData) {
      queryClient.setQueryData<NoteItem[]>(queryKey, () => {
        return produce(
          (previousNoteData ?? {}) as NoteItem[],
          (draft) => {
            draft.forEach((note) => {
              if (
                note &&
                updatedNote &&
                note.id === updatedNote.id
              ) {
                assign(note, updatedNote);
              }
            });
          }
        );
      });
    }
  });
};

export function useUpdateNote(queryKey: QueryKey) {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();
  
  return useMutation({
    mutationFn: async (variables: UpdateNoteInput) => {
      const response = await graphqlClient.models.Note.update({
        ...variables,
        // TODO: fix type error: Type 'string | null | undefined' is not assignable to type 'string | undefined'.
        entityId: variables.entityId as string,
        // TODO: fix type error: Type 'string | null | undefined' is not assignable to type 'string | undefined'.
        owner: variables.owner as string,
        // TODO: fix type error: Type 'string | null | undefined' is not assignable to type 'string | undefined'.
        content: variables.content as string,
        // TODO: fix type error: Type 'EntityType | null | undefined' is not assignable to type '"DAILYFIRE" | "REPLAY" | "FEATURED_VIDEO" | "COURSE_LESSON" | "COURSE_CHAPTER" | "COURSE" | undefined'.
        entityType: variables.entityType as EntityType,
        // TODO: fix type error: Type 'boolean | null | undefined' is not assignable to type 'boolean | undefined'.
        pinned: variables.pinned as boolean
      });
      if (response.errors) {
        throw response.errors;
      }
      return response.data;
    },
    onMutate: (input) => {
      const previousNotes = queryClient.getQueriesData(
        { queryKey }
      );
      updateNoteInQueryData(
        queryClient,
        previousNotes as any,
        input as NoteItem
      );
      return { previousNotes };
    },
    onError: (error, updatedNote, context) => {
      console.error('Error updating note: ', error, updatedNote);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'note.errors.update',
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
        context.previousNotes as any,
        updatedNote as NoteItem
      );
      queryClient.invalidateQueries({
        queryKey,
        refetchType: 'none',
      });
    },
  });
}