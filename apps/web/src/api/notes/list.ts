import { useQuery } from '@tanstack/react-query';
import {
  ListNoteByEntityIdAndEntityPositionQueryVariables,
  ListNotesQueryVariables
} from '@/__generated__/API';
import { listNotesByEntityQueryKey } from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';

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
