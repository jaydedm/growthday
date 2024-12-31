'use client';

import {
  getPaymentMethodQueryKey,
  getStripeScheduledSubscriptionQueryKey,
  listStripeSubscriptionsQueryKey,
  listStripeTransactionsQueryKey
} from '@/api/payments/query-options';
import { getPurchaseErrorMessage } from '@/api/purchase/purchase-error';
import { getEntitlementsQueryKey } from '@/entitlements/api/query-options';
import useStableCallback from '@/hooks/use-stable-callback';
import { useStripeSdk } from '@/libs/stripe/stripe-provider';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { AnalyticsProps } from '@/types';
import { useLingui } from '@lingui/react';
import { Stripe } from '@stripe/stripe-js';
import { useQueryClient } from '@tanstack/react-query';
import { maxBy, partition } from 'lodash-es';
import { useCallback } from 'react';
import { usePurchaseOffers, useUpdateSubscription } from './mutations';
import {
  PurchaseFlowState,
  PurchaseOfferingProduct,
  PurchaseResponse
} from './types';
import { handleSCAFlow } from './stripe/sca';
import { getOfferType, isMembershipProduct } from './utils';

/**
 * Main purchase execution function
 * Flow:
 * 1. Executes all purchase operations in parallel
 * 2. Checks if SCA is required
 * 3. If SCA is needed, handles the SCA flow and potentially reruns the purchase
 */
async function executePurchase({
  stripe,
  purchaseOffers,
  updateSubscription,
  state,
  paymentMethodId,
  analyticsParentId,
  analyticsContext
}: {
  stripe: Stripe | null | undefined;
  purchaseOffers: ReturnType<typeof usePurchaseOffers>['mutateAsync'];
  updateSubscription: ReturnType<typeof useUpdateSubscription>['mutateAsync'];
  state: PurchaseFlowState;
  paymentMethodId?: string;
} & AnalyticsProps) {
  const responses: PurchaseResponse[] = [];

  if (state.subscription) {
    const subscriptionResult = await updateSubscription(state.subscription);
    responses.push({
      input: state.subscription,
      result: subscriptionResult,
      type: 'membership' as const
    });
  }

  if (state.offers) {
    const offerResult = await purchaseOffers(state.offers);
    responses.push({
      input: state.offers,
      result: offerResult,
      type: 'offer' as const
    });
  }

  // Check if any response requires SCA
  const requiresSCA = responses.some(
    ({ result }) => result?.requiresAction && result.paymentIntents?.length
  );

  if (requiresSCA) {
    const scaResult = await handleSCAFlow(stripe, responses, paymentMethodId, {
      analyticsParentId,
      analyticsContext
    });
    // If SCA generated new purchase requirements, rerun the purchase flow
    if (scaResult.offers || scaResult.subscription) {
      return executePurchase({
        stripe,
        purchaseOffers,
        updateSubscription,
        state: scaResult,
        paymentMethodId,
        analyticsParentId,
        analyticsContext
      });
    }
  }
}
/**
 * Main hook for purchasing products
 * Overall flow:
 * 1. Validates user and input
 * 2. Separates products into memberships and offers
 * 3. Prepares purchase state
 * 4. Executes purchase
 * 5. Invalidates relevant queries after success
 */
export function usePurchaseProducts({
  analyticsParentId,
  analyticsContext,
  marketingData,
  canDowngrade
}: AnalyticsProps & {
  marketingData?: string | null;
  canDowngrade?: boolean;
}) {
  const authStore = useAuthStore();
  const purchaseOffers = usePurchaseOffers();
  const updateSubscription = useUpdateSubscription();
  const { data: stripe } = useStripeSdk();
  const queryClient = useQueryClient();
  const linguiCtx = useLingui();

  const postPurchaseInvalidations = useStableCallback(() => {
    setTimeout(async () => {
      const user = authStore.get.user();
      if (user) {
        // Invalidate relevant queries after successful purchase
        const queries = [
          getEntitlementsQueryKey(user.id),
          getPaymentMethodQueryKey(user.id),
          listStripeSubscriptionsQueryKey(user.id),
          listStripeTransactionsQueryKey(user.id),
          getStripeScheduledSubscriptionQueryKey(user.id)
        ];
        queries.forEach((queryKey) =>
          queryClient.invalidateQueries({ queryKey })
        );
      }
    }, 300);
  });

  return useCallback(
    async ({
      offeringProducts,
      offeringStackId,
      campaignId,
      paymentMethodId
    }: {
      offeringProducts: PurchaseOfferingProduct[];
      campaignId?: string | null;
      offeringStackId?: string | null;
      paymentMethodId: string;
    }) => {
      try {
        analytics.track('Purchase Start', {
          element_id: 'purchase-flow',
          type: 'FORM',
          parent_id: analyticsParentId,
          context: {
            ...analyticsContext,
            products: offeringProducts.map((item) => ({
              offering_id: item.offeringId,
              product_id: item.product?.id ?? '',
              product_name: item.product?.name ?? '',
              product_description: item.product?.description ?? '',
              product_namespace: item.product?.productNamespace ?? '',
              price_id: item.product?.priceId ?? '',
              is_membership: isMembershipProduct(item.product)
            }))
          }
        });

        // Validate user and input
        const user = authStore.get.user();
        if (!user) throw new Error('UNAUTHORIZED');
        if (!offeringProducts.length) throw new Error('NO_PRODUCTS');

        const offeringWithProducts = offeringProducts.filter(
          ({ product }) => product
        );

        // Separate products into memberships and offers
        const [membershipProducts, offerProducts] = partition(
          offeringWithProducts,
          ({ product }) => isMembershipProduct(product)
        );

        const state: PurchaseFlowState = {};

        // Prepare offer purchase state if offers exist
        if (offerProducts.length) {
          state.offers = offerProducts.reduce<
            NonNullable<PurchaseFlowState['offers']>
          >(
            (acc, { product, offeringId }) => ({
              ...acc,
              offerIds: [...acc.offerIds, product.priceId],
              offerTypes: [...acc.offerTypes, getOfferType(product)],
              offeringIds: [...(acc.offeringIds ?? []), offeringId]
            }),
            {
              offerIds: [],
              offerTypes: [],
              offeringIds: [],
              marketingData,
              offeringStackId,
              campaignId,
              paymentMethodId
            }
          );
        }

        // Prepare subscription state if membership exists
        const membershipProduct =
          maxBy(membershipProducts, 'product.subscriptionGroupOrder') ||
          membershipProducts[0];

        if (membershipProduct) {
          state.subscription = {
            offeringId: membershipProduct.offeringId,
            priceId: membershipProduct.product.priceId!,
            marketingData,
            offeringStackId,
            campaignId,
            paymentMethodId,
            canDowngrade
          };
        }

        // Execute the purchase flow
        await executePurchase({
          analyticsParentId,
          analyticsContext,
          stripe,
          purchaseOffers: purchaseOffers.mutateAsync,
          updateSubscription: updateSubscription.mutateAsync,
          state,
          paymentMethodId
        });

        // Track successful purchase
        analytics.track('Purchase Success', {
          element_id: 'purchase-flow',
          type: 'FORM',
          parent_id: analyticsParentId,
          context: {
            ...analyticsContext,
            products: offeringProducts.map((item) => ({
              offering_id: item.offeringId,
              product_id: item.product?.id ?? '',
              product_name: item.product?.name ?? '',
              product_description: item.product?.description ?? '',
              price_id: item.product?.priceId ?? '',
              is_membership: isMembershipProduct(item.product)
            })),
            has_offers: !!state.offers,
            has_membership: !!state.subscription
          }
        });

        postPurchaseInvalidations();
      } catch (error) {
        analytics.track('Purchase Error', {
          element_id: 'purchase-flow',
          type: 'FORM',
          parent_id: analyticsParentId,
          context: {
            ...analyticsContext,
            error: error instanceof Error ? error.message : 'Unknown error',
            products: offeringProducts.map((item) => ({
              offering_id: item.offeringId,
              product_id: item.product?.id ?? '',
              product_name: item.product?.name ?? '',
              product_description: item.product?.description ?? '',
              price_id: item.product?.priceId ?? '',
              is_membership: isMembershipProduct(item.product),
              campaign_data: marketingData,
              campaign_id: campaignId,
              offering_stack_id: offeringStackId
            }))
          }
        });
        console.error(error);
        const message = getPurchaseErrorMessage({
          error,
          i18n: linguiCtx.i18n,
          defaultMessage: linguiCtx.i18n.t('error.something-went-wrong')
        });
        snackbarStore.set.create('error', message);
        throw error;
      }
    },
    [
      analyticsParentId,
      analyticsContext,
      authStore.get,
      stripe,
      purchaseOffers.mutateAsync,
      updateSubscription.mutateAsync,
      postPurchaseInvalidations,
      marketingData,
      canDowngrade,
      linguiCtx.i18n
    ]
  );
}
