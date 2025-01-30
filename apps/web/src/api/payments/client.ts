import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { PaginatedApiData } from '@/types';
import type { DefaultError } from '@tanstack/query-core';
import {
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  useQueries,
  useQuery,
  useQueryClient,
  UseQueryOptions,
  UseQueryResult,
  useSuspenseQuery
} from '@tanstack/react-query';
import groupBy from 'lodash-es/groupBy';
import compact from 'lodash-es/compact';
import partition from 'lodash-es/partition';
import { useCallback } from 'react';
import {
  getPaymentMethodQuery,
  getProductByIdQuery,
  getStripePriceQuery
} from './get';
import {
  listStripeExternalSubscriptionsQuery,
  listStripeSubscriptionsQuery,
  listStripeTransactionsQuery
} from './list';
import {
  GetPaymentMethodQueryKey,
  getStripePriceQueryKey,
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
  const { data: stripeSubscriptions } = useSuspenseQuery(
    listStripeSubscriptionsQuery(graphqlClient, user?.id ?? '')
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
  return useSuspenseQuery(getPaymentMethodQuery(graphqlClient, userId));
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
  return useQuery({
    ...getPaymentMethodQuery(graphqlClient, userId),
    ...options
  });
}

export function useListStripeTransactions(
  options: Omit<
    UseInfiniteQueryOptions<
      PaginatedApiData<StripeTransaction>,
      DefaultError,
      StripeTransaction[],
      PaginatedApiData<StripeTransaction>,
      ListStripeTransactionsQueryKey,
      PaginatedApiData<StripeTransaction>['nextToken']
    >,
    'queryFn' | 'queryKey' | 'getNextPageParam' | 'initialPageParam'
  > = {}
) {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';

  return useInfiniteQuery({
    ...listStripeTransactionsQuery(graphqlClient, userId),
    ...options
  });
}

export function useStreamProductById(
  productId: string,
  store?: Schema['Product']['type']['store'],
  priceId?: string
) {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId() ?? '';

  return useQuery(
    getProductByIdQuery(graphqlClient, userId, productId, store, priceId)
  );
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

export function useFetchStripePrices() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useCallback(
    async (stripePriceIds: string[] = []) => {
      const stripeIdsMap: Record<string, StripePrice | null> = {};
      const queryPromises: Promise<any>[] = [];
      stripePriceIds.forEach((stripePriceId) => {
        const queryKey = getStripePriceQueryKey(stripePriceId);
        const cachedQueryData = queryClient.getQueryData<StripePrice>(queryKey);
        if (cachedQueryData) {
          stripeIdsMap[stripePriceId] = cachedQueryData;
        } else {
          queryPromises.push(
            queryClient
              .fetchQuery(getStripePriceQuery(graphqlClient, stripePriceId))
              .then((result) => {
                stripeIdsMap[stripePriceId] = result;
              })
          );
        }
      });
      await Promise.allSettled(queryPromises);
      return stripeIdsMap;
    },
    [queryClient, graphqlClient]
  );
}

export function useGetStripeScheduledSubscription(scheduleId: string) {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const userId = user?.id ?? '';

  const queryKey = getStripeScheduledSubscriptionQueryKey(userId, scheduleId);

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
    enabled: Boolean(userId && scheduleId)
  });
}
