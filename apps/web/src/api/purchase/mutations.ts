import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { useMutation } from '@tanstack/react-query';

export function usePurchaseOffers() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: Schema['purchaseOffer']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.purchaseOffer(input);

      throwGraphqlError(errors);

      return data;
    }
  });
}

export function useUpdateSubscription() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: Schema['updateSubscription']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.updateSubscription(input);

      throwGraphqlError(errors);

      return data;
    }
  });
}
