'use client';

import { StripeSubscription } from '@/api/payments/types';
import { getSubscriberInfoQueryKey } from '@/entitlements/api/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import {
  QueryClient,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';
import dayjs from 'dayjs';
import { produce } from 'immer';
import {
  getStripeScheduledSubscriptionQueryKey,
  listStripeSubscriptionsQueryKey
} from './query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

function updateSubscriptionStatus(
  queryClient: QueryClient,
  userId?: string,
  subscriptionId?: string
) {
  if (!userId || !subscriptionId) return;

  const queriesData = queryClient.getQueriesData<StripeSubscription[]>({
    queryKey: listStripeSubscriptionsQueryKey(userId)
  });

  queriesData.forEach(([queryKey, queryData]) => {
    if (queryData?.length) {
      queryClient.setQueryData<StripeSubscription[]>(
        queryKey,
        produce((draft) => {
          draft?.forEach((subscription) => {
            if (subscription.id === subscriptionId) {
              subscription.canceledAt = dayjs().toISOString();
            }
          });
        })
      );
    }
  });
}

export function useCancelSubscription() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const userId = authStore.useTracked.userId() ?? '';
  return useMutation({
    mutationFn: async (input: Schema['cancelSubscription']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.cancelSubscription(input);

      throwGraphqlError(errors);
      return data;
    },
    onSuccess: (_data, variables) => {
      updateSubscriptionStatus(queryClient, userId, variables?.subscriptionId);
      // Invalidate relevant queries after successful cancel
      const queries = [
        getSubscriberInfoQueryKey(userId),
        listStripeSubscriptionsQueryKey(userId),
        getStripeScheduledSubscriptionQueryKey(userId)
      ];
      queries.forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey })
      );
    }
  });
}
