import { GraphqlClient } from '@/libs/amplify/types';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';
import {
  GetPaymentMethodQueryKey,
  getPaymentMethodQueryKey
} from './query-options';
import { PaymentMethod } from './types';

export function getPaymentMethodQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  paymentMethodId: string | undefined
): UseSuspenseQueryOptions<
  PaymentMethod | null,
  DefaultError,
  PaymentMethod | null,
  GetPaymentMethodQueryKey
> {
  const queryKey = getPaymentMethodQueryKey(owner, paymentMethodId);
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
