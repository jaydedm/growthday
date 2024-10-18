import { DeleteCdnImageMutationVariables } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useMutation } from '@tanstack/react-query';

export function useDeleteCdnImage() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: DeleteCdnImageMutationVariables) => {
      const response = await graphqlClient.mutations.deleteCdnImage(input);

      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    }
  });
}
