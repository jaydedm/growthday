import { useQuery } from '@tanstack/react-query';
import { ListNotesQueryVariables } from '@/__generated__/API';
import { listNotesByEntityQueryKey } from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';

export function useListNotes(variables: ListNotesQueryVariables) {
  const queryKey = listNotesByEntityQueryKey(variables);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.Note.list({
        ...variables,
        filter: variables.filter as any,
        limit: variables.limit as any
      });
      if (errors?.length) {
        throw errors;
      }
      return data;
    }
  })
}
