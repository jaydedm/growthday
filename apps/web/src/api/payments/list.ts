import { GraphqlClient } from '@/libs/amplify/types';
import { PaginatedApiData } from '@/types';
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

export function listStripeTransactionsQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseInfiniteQueryOptions<
  PaginatedApiData<StripeTransaction>,
  DefaultError,
  StripeTransaction[],
  PaginatedApiData<StripeTransaction>,
  ListStripeTransactionsQueryKey,
  PaginatedApiData<StripeTransaction>['nextToken']
> {
  const queryKey = listStripeTransactionsQueryKey(owner);
  return {
    initialPageParam: undefined,
    queryKey,
    queryFn: async ({ pageParam }) => {
      if (!owner) {
        return { data: [], nextToken: undefined };
      }
      const { data, errors } =
        await graphqlClient.queries.getStripeTransactions({
          nextToken: pageParam
        });
      if (errors?.length) {
        console.error(errors);
      }
      return {
        data: compact(data?.items) as unknown as StripeTransaction[],
        nextToken: data?.nextToken
      };
    },
    select: (infiniteData: InfiniteData<PaginatedApiData<StripeTransaction>>) =>
      compact(infiniteData.pages.flatMap((page) => page.data)),

    getNextPageParam: (lastPage: PaginatedApiData<StripeTransaction>) =>
      lastPage?.nextToken
  };
}

export function listStripeSubscriptionsQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  StripeSubscription[] | null,
  DefaultError,
  StripeSubscription[] | null,
  ListStripeSubscriptionsQueryKey
> {
  const queryKey = listStripeSubscriptionsQueryKey(owner);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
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
