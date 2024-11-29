'use client';

import { authStore } from '@/stores/auth-store';
import { useSession } from 'next-auth/react';
import { getPaymentMethodQueryKey } from './query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdatePaymentMethod() {
  const { update: updateSession } = useSession();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId() ?? '';
  return useMutation({
    mutationFn: async (input: Schema['updatePaymentMethod']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.updatePaymentMethod(input);

      if (errors?.length) {
        throw errors;
      }
      return data;
    },
    onSuccess: async (data) => {
      if (data) {
        queryClient.setQueryData(
          getPaymentMethodQueryKey(owner, data.id),
          data
        );
        await updateSession({
          'custom:stripe_payment_id': data.id
        });
      }
    }
  });
}
