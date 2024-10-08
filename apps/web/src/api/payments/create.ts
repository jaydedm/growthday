'use client';

import { getPaymentMethodQueryKey } from './query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useCreatePaymentMethod() {
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: Schema['addPaymentMethod']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.addPaymentMethod(input);

      if (errors?.length) {
        throw errors;
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(getPaymentMethodQueryKey(), data);
    }
  });
}
