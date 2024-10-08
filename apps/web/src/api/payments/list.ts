import { GraphqlClient } from '@/libs/amplify/types';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';
import {
  ListStripeTransactionsQueryKey,
  listStripeTransactionsQueryKey
} from './query-options';
import { StripeTransaction } from './types';

export function listStripeTransactionsQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  StripeTransaction[],
  DefaultError,
  StripeTransaction[],
  ListStripeTransactionsQueryKey
> {
  const queryKey = listStripeTransactionsQueryKey();
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return [];
      }
      const { data, errors } =
        await graphqlClient.queries.getStripeTransactions();
      if (errors?.length) {
        throw errors;
      }
      return (data ?? []) as StripeTransaction[];
    }
  };
}
