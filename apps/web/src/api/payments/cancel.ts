'use client';

import { getEntitlementsQueryKey } from '@/entitlements/api/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { listStripeSubscriptionsQueryKey } from './query-options';

export function useCancelSubscription() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const userId = authStore.useTracked.userId() ?? '';
  return useMutation({
    mutationFn: async (input: Schema['cancelSubscription']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.cancelSubscription(input);

      if (errors?.length) {
        throw errors;
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getEntitlementsQueryKey(userId)
      });
      queryClient.invalidateQueries({
        queryKey: listStripeSubscriptionsQueryKey(userId)
      });
    }
  });
}
