'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { authStore } from '@/stores/auth-store';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSubscriberInfoQueryKey,
  listStripeSubscriptionsQueryKey,
  listStripeTransactionsQueryKey
} from './query-options';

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
        queryKey: getSubscriberInfoQueryKey(userId)
      });
      queryClient.invalidateQueries({
        queryKey: listStripeTransactionsQueryKey(userId)
      });
      queryClient.invalidateQueries({
        queryKey: listStripeSubscriptionsQueryKey(userId)
      });
    }
  });
}
