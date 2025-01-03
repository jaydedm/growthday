import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { useMutation } from '@tanstack/react-query';

export type ProcessPurchaseInput = Schema['processPurchase']['args'];

export function useProcessPurchase() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: ProcessPurchaseInput) => {
      const { errors, data } =
        await graphqlClient.mutations.processPurchase(input);

      throwGraphqlError(errors);

      return data;
    }
  });
}
