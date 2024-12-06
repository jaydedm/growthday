import { isMembershipProduct } from '@/api/purchase/utils';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import type { DefaultError } from '@tanstack/query-core';
import {
  useInfiniteQuery,
  useQueries,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
  useSuspenseQuery
} from '@tanstack/react-query';
import { getPaymentMethodQuery, getStripePriceQuery } from './get';
import {
  listStripeSubscriptionsQuery,
  listStripeTransactionsQuery
} from './list';
import { GetPaymentMethodQueryKey } from './query-options';
import {
  PaymentMethod,
  Product,
  StripePrice,
  StripeSubscription
} from './types';

export function getFilteredSubscriptions(
  stripeSubscriptions: StripeSubscription[] | null = [],
  status: StripeSubscription['status'][] = ['active', 'trialing', 'past_due']
) {
  const filteredSubscriptions =
    stripeSubscriptions?.filter((subscription) =>
      status.includes(subscription.status!)
    ) ?? [];

  const membershipSubscription = filteredSubscriptions.find((sub) =>
    isMembershipProduct(sub.product as unknown as Product)
  );

  return {
    membershipSubscription,
    subscriptions: filteredSubscriptions
  };
}

export function useStreamingUserSubscriptions() {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const stripeCustomerId = user?.['custom:stripe_customer_id'];
  const { data } = useSuspenseQuery(
    listStripeSubscriptionsQuery(
      graphqlClient,
      user?.id ?? '',
      stripeCustomerId
    )
  );

  const { membershipSubscription, subscriptions } =
    getFilteredSubscriptions(data);

  const { membershipSubscription: expiredSubscription } =
    getFilteredSubscriptions(data, ['canceled']);

  return {
    membershipSubscription,
    subscriptions,
    expiredSubscription
  };
}

export function useStreamingPaymentMethod() {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';
  const paymentMethodId = user?.['custom:stripe_payment_id'];
  return useSuspenseQuery(
    getPaymentMethodQuery(graphqlClient, userId, paymentMethodId)
  );
}

export function useGetPaymentMethod(
  options: Omit<
    UseQueryOptions<
      PaymentMethod | null,
      DefaultError,
      PaymentMethod | null,
      GetPaymentMethodQueryKey
    >,
    'queryFn' | 'queryKey'
  > = {}
) {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';
  const paymentMethodId = user?.['custom:stripe_payment_id'];
  return useQuery({
    ...getPaymentMethodQuery(graphqlClient, userId, paymentMethodId),
    ...options
  });
}

export function useListStripeTransactions() {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';
  const stripeCustomerId = user?.['custom:stripe_customer_id'];

  return useInfiniteQuery(
    listStripeTransactionsQuery(graphqlClient, userId, stripeCustomerId)
  );
}

export function useListStripePrices(stripePriceIds: string[] = []) {
  const graphqlClient = useGraphqlClient();

  return useQueries({
    queries: stripePriceIds.map((stripePriceId) =>
      getStripePriceQuery(graphqlClient, stripePriceId)
    ),
    combine: (result) => {
      const stripeIdsMap: Record<
        string,
        UseQueryResult<StripePrice | null>
      > = {};
      result.forEach((queryResult, index) => {
        stripeIdsMap[stripePriceIds[index]] = queryResult;
      });
      return stripeIdsMap;
    }
  });
}
