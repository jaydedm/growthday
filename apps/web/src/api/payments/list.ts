import { GraphqlClient } from '@/libs/amplify/types';
import type { DefaultError } from '@tanstack/query-core';
import {
  InfiniteData,
  UseSuspenseInfiniteQueryOptions,
  UseSuspenseQueryOptions
} from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import {
  ListStripeTransactionsQueryKey,
  listStripeTransactionsQueryKey,
  listStripeSubscriptionsQueryKey,
  ListStripeSubscriptionsQueryKey,
  listStripeExternalSubscriptionsQueryKey,
  ListStripeExternalSubscriptionsQueryKey
} from './query-options';
import { StripeTransaction, StripeSubscription } from './types';

export type ListStripeTransactionPage = {
  transactions: StripeTransaction[];
  pageParam: string | null | undefined;
};

export function listStripeTransactionsQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  stripeCustomerId: string | undefined
): UseSuspenseInfiniteQueryOptions<
  ListStripeTransactionPage,
  DefaultError,
  StripeTransaction[],
  ListStripeTransactionPage,
  ListStripeTransactionsQueryKey,
  ListStripeTransactionPage['pageParam']
> {
  const queryKey = listStripeTransactionsQueryKey(owner, stripeCustomerId);
  return {
    initialPageParam: undefined,
    queryKey,
    queryFn: async ({ pageParam }) => {
      if (!owner || !stripeCustomerId) {
        return { transactions: [], pageParam: undefined };
      }
      const { data, errors } =
        await graphqlClient.queries.getStripeTransactions({
          nextToken: pageParam
        });
      if (errors?.length) {
        console.error(errors);
      }
      return {
        transactions: compact(data?.items) as unknown as StripeTransaction[],
        pageParam: data?.nextToken
      };
    },
    select: (infiniteData: InfiniteData<ListStripeTransactionPage>) =>
      compact(infiniteData.pages.flatMap((page) => page.transactions)),

    getNextPageParam: (lastPage: ListStripeTransactionPage) =>
      lastPage?.pageParam
  };
}

export function listStripeSubscriptionsQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  stripeCustomerId: string | undefined
): UseSuspenseQueryOptions<
  StripeSubscription[] | null,
  DefaultError,
  StripeSubscription[] | null,
  ListStripeSubscriptionsQueryKey
> {
  const queryKey = listStripeSubscriptionsQueryKey(owner, stripeCustomerId);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner || !stripeCustomerId) {
        return [];
      }
      const { data, errors } =
        await graphqlClient.queries.getStripeSubscriptions();
      if (errors?.length) {
        console.error(errors);
      }
      return data as StripeSubscription[];
    }
  };
}

export function listStripeExternalSubscriptionsQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  StripeSubscription[] | null,
  DefaultError,
  StripeSubscription[] | null,
  ListStripeExternalSubscriptionsQueryKey
> {
  const queryKey = listStripeExternalSubscriptionsQueryKey(owner);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return [];
      }
      const { data, errors } =
        await graphqlClient.queries.getStripeExternalSubscriptions();

      if (errors?.length) {
        console.error(errors);
      }
      return data as StripeSubscription[];
    }
  };
}
