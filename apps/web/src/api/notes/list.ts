import { useQuery } from '@tanstack/react-query';
import {
  ListNoteByEntityIdAndEntityPositionQueryVariables,
  ListNotesQueryVariables
} from '@/__generated__/API';
import { listNotesByEntityQueryKey } from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { NoteItem } from './types';

export function useListNotes(
  variables: ListNoteByEntityIdAndEntityPositionQueryVariables
) {
  const queryKey = listNotesByEntityQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.Note.listNoteByEntityIdAndEntityPosition({
          ...variables,
          entityId: variables.entityId as any,
          entityPosition: variables.entityPosition as any
        });
      if (errors?.length) {
        throw errors;
      }
      return data;
    }
  });
}

export function useListAllNotes() {
  const queryKey = ['ListAllNotes'];
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const firstResponse = await graphqlClient.models.Note.list({ limit: 1000 });
      if (firstResponse.errors?.length) {
        throw firstResponse.errors;
      }
      if (!firstResponse.nextToken) {
        return firstResponse.data;
      }
      
      let results: NoteItem[] = []
      for (const record of firstResponse.data) {
        results.push(record as NoteItem);
      }
      
      let nextToken: string | null = firstResponse.nextToken;
      
      while (nextToken) {
        const {
          data,
          errors,
          nextToken: token
        } = await graphqlClient.models.Note.list({
          limit: 1000,
          nextToken
        });
        if (errors) throw errors;
    
        // merge results
        for (const record of data) {
          results.push(record as NoteItem);
        }
        if (!token) break;
        nextToken = String(token) || null;
      
      }
      return results;
    }
  });
}