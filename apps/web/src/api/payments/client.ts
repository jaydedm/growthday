import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import type { DefaultError } from '@tanstack/query-core';
import {
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  useQueries,
  useQuery,
  UseQueryOptions,
  UseQueryResult,
  useSuspenseQuery
} from '@tanstack/react-query';
import groupBy from 'lodash-es/groupBy';
import compact from 'lodash-es/compact';
import partition from 'lodash-es/partition';
import { getPaymentMethodQuery, getStripePriceQuery } from './get';
import {
  listStripeExternalSubscriptionsQuery,
  listStripeSubscriptionsQuery,
  ListStripeTransactionPage,
  listStripeTransactionsQuery
} from './list';
import {
  GetPaymentMethodQueryKey,
  ListStripeTransactionsQueryKey
} from './query-options';
import {
  PaymentMethod,
  StripePrice,
  StripeSubscription,
  StripeTransaction
} from './types';

export function mapSubscriptions(
  stripeSubscriptions: StripeSubscription[] | null = []
) {
  const activeSubscriptionsStatuses: StripeSubscription['status'][] = [
    'active',
    'trialing',
    'past_due'
  ];

  const [activeSubscriptions, expiredSubscriptions] = partition(
    stripeSubscriptions,
    (subscription) => activeSubscriptionsStatuses.includes(subscription.status!)
  );

  const groupedSubscriptions = groupBy(activeSubscriptions, 'type');
  const groupedExpiredSubscriptions = groupBy(expiredSubscriptions, 'type');

  return {
    active: {
      memberships: groupedSubscriptions['MEMBERSHIP'] ?? [],
      gifts: groupedSubscriptions['GIFT_SUBSCRIPTION'] ?? [],
      teams: groupedSubscriptions['TEAMS'] ?? [],
      others: groupedSubscriptions['NONE'] ?? [],
      subscriptions: activeSubscriptions
    },
    expired: {
      memberships: groupedExpiredSubscriptions['MEMBERSHIP'] ?? [],
      gifts: groupedExpiredSubscriptions['GIFT_SUBSCRIPTION'] ?? [],
      teams: groupedExpiredSubscriptions['TEAMS'] ?? [],
      others: groupedExpiredSubscriptions['NONE'] ?? [],
      subscriptions: expiredSubscriptions
    }
  };
}

export function useStreamingUserSubscriptions() {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const stripeCustomerId = user?.['custom:stripe_customer_id'];
  const { data: stripeSubscriptions } = useSuspenseQuery(
    listStripeSubscriptionsQuery(
      graphqlClient,
      user?.id ?? '',
      stripeCustomerId
    )
  );
  const { data: externalSubscriptions } = useSuspenseQuery(
    listStripeExternalSubscriptionsQuery(graphqlClient, user?.id ?? '')
  );

  const mappedExternalSubscriptions = mapSubscriptions(externalSubscriptions);

  const mappedStripeSubscriptions = mapSubscriptions(stripeSubscriptions);

  const membershipSubscription =
    mappedStripeSubscriptions.active.memberships[0] ||
    mappedExternalSubscriptions.active.teams[0] ||
    mappedExternalSubscriptions.active.gifts[0];

  return {
    ...mappedStripeSubscriptions,
    membershipSubscription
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

export function useListStripeTransactions(
  options: Omit<
    UseInfiniteQueryOptions<
      ListStripeTransactionPage,
      DefaultError,
      StripeTransaction[],
      ListStripeTransactionPage,
      ListStripeTransactionsQueryKey,
      ListStripeTransactionPage['pageParam']
    >,
    'queryFn' | 'queryKey' | 'getNextPageParam' | 'initialPageParam'
  > = {}
) {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';
  const stripeCustomerId = user?.['custom:stripe_customer_id'];

  return useInfiniteQuery({
    ...listStripeTransactionsQuery(graphqlClient, userId, stripeCustomerId),
    ...options
  });
}

export function useGetStripePrice(stripePriceId?: string | null) {
  const graphqlClient = useGraphqlClient();

  return useQuery(getStripePriceQuery(graphqlClient, stripePriceId ?? ''));
}

export function useListStripePrices(stripePriceIds: string[] = []) {
  const graphqlClient = useGraphqlClient();
  const compactStripePriceIds = compact(stripePriceIds);

  return useQueries({
    queries: compactStripePriceIds.map((stripePriceId) =>
      getStripePriceQuery(graphqlClient, stripePriceId)
    ),
    combine: (result) => {
      const stripeIdsMap: Record<
        string,
        UseQueryResult<StripePrice | null>
      > = {};
      result.forEach((queryResult, index) => {
        stripeIdsMap[compactStripePriceIds[index]] = queryResult;
      });
      return stripeIdsMap;
    }
  });
}
