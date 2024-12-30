import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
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
  getStripeScheduledSubscriptionQueryKey,
  ListStripeTransactionsQueryKey
} from './query-options';
import {
  PaymentMethod,
  StripePrice,
  StripeSubscription,
  StripeSubscriptionSchedule,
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
  const authStore = useAuthStore();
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

  return mapSubscriptions(stripeSubscriptions);
}

export function useStreamingExternalSubscriptions() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const { data: externalSubscriptions } = useSuspenseQuery(
    listStripeExternalSubscriptionsQuery(graphqlClient, user?.id ?? '')
  );

  return mapSubscriptions(externalSubscriptions);
}

export function useStreamingMembershipSubscription() {
  const userSubscriptions = useStreamingUserSubscriptions();
  const externalSubscriptions = useStreamingExternalSubscriptions();

  return (
    userSubscriptions.active.memberships[0] ||
    externalSubscriptions.active.teams[0] ||
    externalSubscriptions.active.gifts[0]
  );
}

export function useStreamingPaymentMethod() {
  const authStore = useAuthStore();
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
  const authStore = useAuthStore();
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
  const authStore = useAuthStore();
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
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();

  return useQuery(getStripePriceQuery(graphqlClient, stripePriceId ?? ''));
}

export function useListStripePrices(stripePriceIds: string[] = []) {
  const authStore = useAuthStore();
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

export function useGetStripeScheduledSubscription(scheduleId: string) {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';
  const stripeCustomerId = user?.['custom:stripe_customer_id'];

  const queryKey = getStripeScheduledSubscriptionQueryKey(
    userId,
    stripeCustomerId,
    scheduleId
  );

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.queries.getStripeScheduledSubscription({
          scheduleId
        });
      if (errors?.length) {
        console.error(errors);
      }
      return data as StripeSubscriptionSchedule;
    },
    enabled: Boolean(userId && stripeCustomerId && scheduleId)
  });
}
