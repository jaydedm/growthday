'use client';

import { ProductSubscriptionGroup } from '@/__generated__/API';
import { Product, PurchaseResult } from '@/api/payments/types';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import maxBy from 'lodash-es/maxBy';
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

function useUpdateSubscription() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    mutationFn: async (input: Schema['updateSubscription']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.updateSubscription(input);

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}

export function usePurchaseProducts() {
  const { mutateAsync: purchaseOffers } = usePurchaseOffers();
  const { mutateAsync: updateSubscription } = useUpdateSubscription();
  return useCallback(
    async (
      offeringProducts: Array<{ offeringId: string; product: Product }>
    ) => {
      const [membershipOfferingProducts, offerOfferingProducts] = partition(
        offeringProducts,
        (value) => isMembershipProduct(value.product)
      );

      const promises: Promise<PurchaseResult>[] = [];

      if (offerOfferingProducts.length) {
        const purchaseOfferInput = offerOfferingProducts.reduce<
          Schema['purchaseOffer']['args']
        >(
          (prev, curr) => ({
            offerIds: [...prev.offerIds, curr.product.stripePriceId],
            offerTypes: [...prev.offerTypes, mapOfferType(curr.product)]
          }),
          { offerIds: [], offerTypes: [] }
        );

        // @ts-ignore
        promises.push(purchaseOffers(purchaseOfferInput));
      }

      const membershipOfferingProduct = maxBy(
        membershipOfferingProducts,
        'subscriptionGroupOrder'
      );

      if (membershipOfferingProduct) {
        const updateSubscriptionInput: Schema['updateSubscription']['args'] = {
          offeringId: membershipOfferingProduct.offeringId,
          priceId: membershipOfferingProduct.product.stripePriceId!
        };

        // @ts-ignore
        promises.push(updateSubscription(updateSubscriptionInput));
      }

      const result = await Promise.all(promises);

      return result;
    },
    [updateSubscription, purchaseOffers]
  );
}
