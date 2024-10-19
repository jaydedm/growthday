import { Note, UpdateNoteInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNoteQueryKey } from './get';

export type UpdateNoteInputWithoutOwner = Omit<UpdateNoteInput, 'owner'>;

interface MutationContext {
  queryKey: QueryKey;
  updatedNote: Note;
}

/**
 * Displays an error message to the user via snackbar.
 *
 * @param {Error} error - The error that occurred.
 * @param {string} message - The localized error message.
 */
function showErrorSnackbar(error: Error, message: string) {
  console.error('Error updating note:', error);
  snackbarStore.set.create('error', message);
}

/**
 * A hook that returns a React Query `useMutation` hook for updating a Note.
 *
 * @returns {UseMutationResult<Note, Error, UpdateNoteInputWithoutOwner>}
 */
export function useUpdateNote() {
  const userId = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation<Note, Error, UpdateNoteInputWithoutOwner, MutationContext>(
    {
      mutationFn: async (input: UpdateNoteInputWithoutOwner): Promise<Note> => {
        if (!userId) {
          throw new Error('User ID is required to update the note');
        }

        const response = await graphqlClient.models.Note.update({
          ...input,
          content: input.content as string,
          owner: userId
        });

        if (response.errors?.length) {
          const errorMessage = response.errors.map((e) => e.message).join(', ');
          throw new Error(errorMessage);
        }

        return response.data as Note;
      },
      onMutate: async (variables: UpdateNoteInputWithoutOwner) => {
        const queryKey = getNoteQueryKey({
          entityId: variables.entityId,
          parentId: variables.parentId
        });

        const updatedNote: Note = {
          __typename: 'Note',
          ...variables,
          content: variables.content as string,
          owner: userId ?? '',
          updatedAt: new Date().toISOString()
        };

        // Optimistically update the cache with the updated note
        queryClient.setQueryData<Note>(queryKey, updatedNote);

        return { queryKey, updatedNote };
      },
      onError: (
        error,
        variables: UpdateNoteInputWithoutOwner,
        context: MutationContext | undefined
      ) => {
        showErrorSnackbar(
          error,
          i18n.t({
            id: 'note.errors.update',
            message: 'Error updating note. Please try again later!'
          })
        );

        // Rollback cache update if mutation fails
        if (context?.queryKey) {
          queryClient.removeQueries({ queryKey: context.queryKey });
        }
      },
      onSettled: (
        data,
        error,
        variables: UpdateNoteInputWithoutOwner,
        context: MutationContext | undefined
      ) => {
        // Ensure query cache is up-to-date after mutation
        if (context?.queryKey) {
          queryClient.invalidateQueries({ queryKey: context.queryKey });
        }
      }
    }
  );
}
