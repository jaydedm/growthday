'use client';
import { useQuery } from '@tanstack/react-query';
import { GetNoteQueryVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { noteContentQueryKey } from './query-options';

/**
 * A hook that returns a react query useQuery hook for fetching a notes content by id.
 */
export function useGetNoteContent(variables: GetNoteQueryVariables) {
  const contentQueryKey = noteContentQueryKey(variables.id);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey: contentQueryKey,
    queryFn: async () => {
      const response = await graphqlClient.models.Note.get(variables);
      if (response.errors) throw response.errors;
      if (response.data && Object.keys(response.data).length > 0) {
        return response.data.content;
      } else {
        return '';
      }
    }
  })
}
