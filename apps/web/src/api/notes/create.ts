import { CreateNoteInput, Note } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNoteQueryKey } from './get';

export type CreateNoteInputWithoutOwner = Omit<CreateNoteInput, 'owner'>;

interface MutationContext {
  queryKey: QueryKey;
  newNote: Note;
}

/**
 * Hook to create a new Note using a React Query mutation with optimistic updates.
 *
 * @returns {UseMutationResult<Note, Error, CreateNoteInput>}
 */
export function useCreateNote() {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const { i18n } = useLingui();

  return useMutation<Note, Error, CreateNoteInputWithoutOwner, MutationContext>(
    {
      mutationFn: async (input: CreateNoteInputWithoutOwner): Promise<Note> => {
        if (!userId) {
          throw new Error('User ID is required to fetch the note');
        }

        const response = await graphqlClient.models.Note.create({
          ...input,
          owner: userId
        });

        if (response.errors?.length) {
          const errorMessage = response.errors.map((e) => e.message).join(', ');
          throw new Error(errorMessage);
        }

        return response.data as Note;
      },
      onMutate: async (input: CreateNoteInputWithoutOwner) => {
        const queryKey = getNoteQueryKey(userId ?? '', {
          entityId: input.entityId,
          parentId: input.parentId
        });

        const newNote: Note = {
          __typename: 'Note',
          ...input,
          owner: userId ?? '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // Optimistically update the cache with the new note
        queryClient.setQueryData<Note>(queryKey, newNote);

        return { queryKey, newNote };
      },
      onError: (error, input, context: MutationContext | undefined) => {
        console.error('Error creating note: ', error, input);

        // Show user-friendly error message
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'note.errors.create',
            message: 'Error creating note. Please try again later!'
          })
        );

        // Rollback cache update if mutation fails
        if (context?.queryKey) {
          queryClient.removeQueries({ queryKey: context.queryKey });
        }
      },
      onSettled: (data, error, input, context: MutationContext | undefined) => {
        if (!error && data) {
          // Ensure query cache is up-to-date after mutation
          const queryKey = getNoteQueryKey(userId ?? '', {
            entityId: input.entityId,
            parentId: input.parentId
          });

          queryClient.invalidateQueries({ queryKey });
        }
      }
    }
  );
}
