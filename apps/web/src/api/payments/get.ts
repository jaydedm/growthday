import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';
import {
  GetPaymentMethodQueryKey,
  getPaymentMethodQueryKey,
  getStripePriceQueryKey,
  GetStripePriceQueryKey,
  getProductByIdQueryKey,
  GetProductByIdQueryKey
} from './query-options';
import {
  PaymentMethod,
  Product,
  productSelectionSet,
  StripePrice
} from './types';

export function getPaymentMethodQuery(
  graphqlClient: GraphqlClient,
  owner: string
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
      if (!owner) {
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

export function getStripePriceQuery(
  graphqlClient: GraphqlClient,
  stripePriceId: string
): UseSuspenseQueryOptions<
  StripePrice | null,
  DefaultError,
  StripePrice | null,
  GetStripePriceQueryKey
> {
  const queryKey = getStripePriceQueryKey(stripePriceId);
  return {
    queryKey,
    // stripe price is not going to change against a price id
    staleTime: Infinity,
    queryFn: async () => {
      if (!stripePriceId) {
        return null;
      }
      const { data, errors } = await graphqlClient.queries.getStripePrice({
        stripePriceId
      });
      if (errors?.length) {
        console.error(errors);
      }
      return data as StripePrice;
    }
  };
}

export function getProductByIdQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  productId: string,
  store?: Schema['Product']['type']['store'],
  priceId?: string
): UseSuspenseQueryOptions<
  Product | null,
  DefaultError,
  Product | null,
  GetProductByIdQueryKey
> {
  const queryKey = getProductByIdQueryKey(owner, productId, {
    store: store || '',
    priceId: priceId || ''
  });
  return {
    queryKey,
    queryFn: async () => {
      if (!owner || !productId) {
        return null;
      }
      const { data, errors } =
        await graphqlClient.models.Product.listProductByProductIdAndStoreAndPriceId(
          {
            productId,
            ...(store
              ? {
                  storePriceId: {
                    beginsWith: { store, priceId: priceId || '' }
                  }
                }
              : {})
          },
          {
            selectionSet: productSelectionSet
          }
        );

      if (errors?.length) {
        console.error(errors);
      }

      return (data?.[0] as Product) || null;
    }
  };
}
