'use client';
import { useQuery } from "@tanstack/react-query";
import { GetNoteQueryVariables } from "@/__generated__/API";
import { useGraphqlClient } from "@/utils/amplify-utils-client";

export function useGetNoteContent(variables: GetNoteQueryVariables) {
  const queryKey = ['GetNoteContent', variables];
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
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
