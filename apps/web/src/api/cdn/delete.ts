import { DeleteCdnImageMutationVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { useMutation } from '@tanstack/react-query';

export function useDeleteCdnImage() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: DeleteCdnImageMutationVariables) => {
      const response = await graphqlClient.mutations.deleteCdnImage(input);

      throwGraphqlError(response.errors);
      return response.data;
    }
  });
}
