'use client';

import { useQuery } from '@tanstack/react-query';
import {
  EntityType,
  ListNotesByEntityIdQueryVariables,
  ListNotesByOwnerQueryVariables
} from '@/__generated__/API';
import { NoteItem } from './types';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { noteStore } from '@/stores/note-store';
import { authStore } from '@/stores/auth-store';

/**
 * Fetch all notes by entity id, using paginated queries.
 */
export function useListAllNotesByEntityId(
  variables: ListNotesByEntityIdQueryVariables
) {
  const queryKey = ['ListAllNotesByEntityId', { entityId: variables.entityId }];
  const graphqlClient = useGraphqlClient();
  return useQuery({
    queryKey,
    queryFn: async () => {
      const firstResponse = await graphqlClient.models.Note.listNotesByEntityId(variables as any);
      if (firstResponse.errors?.length) {
        throw firstResponse.errors;
      }

      let results: NoteItem[] = firstResponse.data as unknown as NoteItem[];
      let nextToken: string | undefined = firstResponse.nextToken || undefined;

      while (nextToken) {
        const response = await graphqlClient.models.Note.listNotesByEntityId(variables as any, {
          nextToken
        });
        if (response.errors?.length) throw response.errors;
        if (response.data) results = [...results, ...(response.data as unknown as NoteItem[])];
        if (!response.nextToken) break;
        nextToken = response.nextToken as string;
      }
      return results;
    }
  });
}

/**
 * Fetch all notes by owner using paginated queries.
 */
export function useListAllNotesByOwner(
  variables: ListNotesByOwnerQueryVariables
) {
  const queryKey = ['ListAllNotesByOwner', variables];
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const firstResponse = await graphqlClient.models.Note.listNotesByOwner(variables as any, {
        selectionSet: notesSelectionSet,
        sortDirection: 'DESC'
      });
      if (firstResponse.errors?.length) {
        throw firstResponse.errors;
      }

      let results: NoteItem[] = firstResponse.data as unknown as NoteItem[];
      let nextToken: string | undefined = firstResponse.nextToken || undefined;

      while (nextToken) {
        const response = await graphqlClient.models.Note.listNotesByOwner(variables as any, {
          nextToken,
          selectionSet: notesSelectionSet,
          sortDirection: 'DESC'
        });
        if (response.errors?.length) throw response.errors;
        if (response.data) results = [...results, ...(response.data as unknown as NoteItem[])];
        if (!response.nextToken) break;
        nextToken = response.nextToken as string;
      }
      return results;
    }
  });
}

/**
 * Creates the correct query variables from state for listing all notes by owner.
 */
export function getListAllNotesByOwnerQueryVariables() {
  const filter = noteStore.get.filter();
  const pinned = noteStore.get.pinned();
  let variables: ListNotesByOwnerQueryVariables = {
    owner: authStore.get.userId()!,
    filter: {}
  };
  
  if (filter) {
    variables.filter!.entityType = { eq: filter as EntityType };
  }
  if (pinned) {
    variables.filter!.pinned = { eq: pinned };
  }
  return variables;
};


/**
 * Selection set for notes.
 */
export const notesSelectionSet = [
  'id',
  'entityId',
  'entityType',
  'pinned',
  'createdAt',
  'owner'
] as const;
