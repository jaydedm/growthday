'use client';

import { ListNotesByOwnerQueryVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery } from '@tanstack/react-query';
import {
  listNotesByEntityIdQueryKey,
  listNotesByOwnerQueryKey
} from './query-options';

/**
 * Fetch all notes by entity id, using paginated queries.
 */
export function useListAllNotesByEntityId(
  variables: ListNotesByOwnerQueryVariables
) {
  const listByEntityIdQueryKey = listNotesByEntityIdQueryKey(variables.owner);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: listByEntityIdQueryKey,
    queryFn: async () => {
      // const firstResponse = await graphqlClient.models.Note.listNotesByEntityId(
      //   variables as any
      // );
      // if (firstResponse.errors?.length) {
      //   throw firstResponse.errors;
      // }
      // let results: NoteItem[] = firstResponse.data as unknown as NoteItem[];
      // let nextToken: string | undefined = firstResponse.nextToken || undefined;
      // while (nextToken) {
      //   const response = await graphqlClient.models.Note.listNotesByEntityId(
      //     variables as any,
      //     {
      //       nextToken
      //     }
      //   );
      //   if (response.errors?.length) throw response.errors;
      //   if (response.data)
      //     results = [...results, ...(response.data as unknown as NoteItem[])];
      //   if (!response.nextToken) break;
      //   nextToken = response.nextToken as string;
      // }
      // return results;
    }
  });
}

/**
 * Fetch all notes by owner using paginated queries.
 */
export function useListAllNotesByOwner(
  variables: ListNotesByOwnerQueryVariables
) {
  const listByOwnerQueryKey = listNotesByOwnerQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: listByOwnerQueryKey,
    queryFn: async () => {
      // const firstResponse = await graphqlClient.models.Note.listNotesByOwner(
      //   variables as any,
      //   {
      //     selectionSet: notesSelectionSet,
      //     sortDirection: 'DESC'
      //   }
      // );
      // if (firstResponse.errors?.length) {
      //   throw firstResponse.errors;
      // }
      // let results: NoteItem[] = firstResponse.data as unknown as NoteItem[];
      // let nextToken: string | undefined = firstResponse.nextToken || undefined;
      // while (nextToken) {
      //   const response = await graphqlClient.models.Note.listNotesByOwner(
      //     variables as any,
      //     {
      //       nextToken,
      //       selectionSet: notesSelectionSet,
      //       sortDirection: 'DESC'
      //     }
      //   );
      //   if (response.errors?.length) throw response.errors;
      //   if (response.data)
      //     results = [...results, ...(response.data as unknown as NoteItem[])];
      //   if (!response.nextToken) break;
      //   nextToken = response.nextToken as string;
      // }
      // return results;
    }
  });
}
