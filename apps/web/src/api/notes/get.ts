import { GetNoteQueryVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { QueryKey, useQuery } from '@tanstack/react-query';

export type Note = Schema['Note']['type'];

// Type for useGetNote variables, restricting it to only 'entityId' and 'parentId'
type UseGetNoteVariables = Pick<GetNoteQueryVariables, 'entityId' | 'parentId'>;

/**
 * Generates a unique query key for fetching a note based on entityId and parentId.
 *
 * @param owner - Logged in user id
 * @param variables - The entity and parent identifiers for the note.
 * @returns A query key for the note query.
 */
export function getNoteQueryKey(
  owner: string,
  variables: UseGetNoteVariables
): QueryKey {
  return ['GetNote', owner, variables.entityId, variables.parentId] as QueryKey;
}

/**
 * Custom hook to fetch a note based on entityId and parentId.
 * It uses TanStack Query (React Query) to manage the fetching process.
 *
 * @param variables - The entity and parent identifiers for the note.
 * @returns The result of the note query.
 */
export function useGetNote(variables: UseGetNoteVariables) {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const queryKey = getNoteQueryKey(userId ?? '', variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      if (!userId) {
        throw new Error('User ID is required to fetch the note');
      }

      const { data, errors } = await graphqlClient.models.Note.get({
        owner: userId,
        entityId: variables.entityId,
        parentId: variables.parentId
      });

      if (errors) {
        throw new Error('Error fetching the note');
      }

      return data;
    },
    enabled: !!userId, // Only enable the query if user is authenticated
    retry: false
  });
}
