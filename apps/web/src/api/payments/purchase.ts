'use client';

import { ProductSubscriptionGroup } from '@/__generated__/API';
import { Product, PurchaseResult } from '@/api/payments/types';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import partition from 'lodash-es/partition';
import { useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';

export function isMembershipProduct(product: Product) {
  return (
    product.subscriptionGroup === ProductSubscriptionGroup.MEMBERSHIP_PLANS
  );
}

export function mapOfferType(product: Product) {
  return product.frequency === 'ONE_TIME' ? 'ONE_TIME' : 'RECURRING';
}

function usePurchaseOffers() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: Schema['purchaseOffer']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.purchaseOffer(input);

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}

// // TODO: Add purchase subscription api once ready in the backend
// function usePurchaseSubscription() {
//   const graphqlClient = useGraphqlClient();
//   return useMutation({
//     mutationFn: async (input: Schema['purchaseSubscription']['args']) => {
//       const { errors, data } =
//         await graphqlClient.mutations.purchaseSubscription(input);
//
//       if (errors?.length) {
//         throw errors;
//       }
//
//       return data;
//     }
//   });
// }

export function usePurchaseProducts() {
  const { mutateAsync: purchaseOffers } = usePurchaseOffers();
  // const { mutateAsync: purchaseSubscription } = usePurchaseSubscription();
  return useCallback(
    async (products: Product[]) => {
      const [membershipProducts, offerProducts] = partition(
        products,
        isMembershipProduct
      );

      const promises: Promise<PurchaseResult>[] = [];

      if (offerProducts.length) {
        const purchaseOfferInput = offerProducts.reduce<
          Schema['purchaseOffer']['args']
        >(
          (prev, curr) => ({
            offerIds: [...prev.offerIds, curr.stripePriceId],
            offerTypes: [...prev.offerTypes, mapOfferType(curr)]
          }),
          { offerIds: [], offerTypes: [] }
        );

        // @ts-ignore
        promises.push(purchaseOffers(purchaseOfferInput));
      }

      if (membershipProducts.length) {
        // TODO: Purchase membership products
      }

      const result = await Promise.all(promises);

      return result;
    },
    [/* purchaseSubscription,*/ purchaseOffers]
  );
}
