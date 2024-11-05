import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import { safeJsonParse } from '@/utils/safe-json';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';
import {
  GetPaymentMethodQueryKey,
  getPaymentMethodQueryKey,
  GetSubscriberInfoQueryKey,
  getSubscriberInfoQueryKey
} from './query-options';
import { PaymentMethod, SubscriberInfo } from './types';

export function getPaymentMethodQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  paymentMethodId?: string
): UseSuspenseQueryOptions<
  PaymentMethod | null,
  DefaultError,
  PaymentMethod | null,
  GetPaymentMethodQueryKey
> {
  const queryKey = getPaymentMethodQueryKey(owner);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner || !paymentMethodId) {
        return null;
      }
      const { data, errors } = await graphqlClient.queries.getPaymentMethod();
      if (errors?.length) {
        const errorMessage = errors[0].message;
        if (errorMessage === 'STRIPE_INFO_NOT_FOUND') {
          return null;
        }
        console.error(errors);
      }
      return data as PaymentMethod;
    }
  };
}

export function getSubscriberInfoQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  SubscriberInfo | null,
  DefaultError,
  SubscriberInfo | null,
  GetSubscriberInfoQueryKey
> {
  const queryKey = getSubscriberInfoQueryKey(owner);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return null;
      }
      const { data, errors } = await graphqlClient.queries.getEntitlements();

      if (errors?.length) {
        console.error(errors);
      }

      const subscriber =
        data?.subscriber as Schema['RevenueCatSubscriber']['type'];

      return {
        ...subscriber,
        entitlements: safeJsonParse(subscriber.entitlements as string),
        nonSubscriptions: safeJsonParse(subscriber.nonSubscriptions as string),
        subscriptions: safeJsonParse(subscriber.subscriptions as string),
        otherPurchases: safeJsonParse(subscriber.otherPurchases as string)
      } as SubscriberInfo;
    }
  };
}
