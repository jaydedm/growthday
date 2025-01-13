'use client';

import {
  getPaymentMethodQueryKey,
  getStripeScheduledSubscriptionQueryKey,
  listStripeSubscriptionsQueryKey,
  listStripeTransactionsQueryKey
} from '@/api/payments/query-options';
import { PurchaseResult } from '@/api/payments/types';
import { getPurchaseErrorMessage } from '@/api/purchase/purchase-error';
import { getSubscriberInfoQueryKey } from '@/entitlements/api/query-options';
import { useRefreshEntitlements } from '@/entitlements/hooks/use-refresh-entitlements';
import useStableCallback from '@/hooks/use-stable-callback';
import { useStripeSdk } from '@/libs/stripe/stripe-provider';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { AnalyticsProps, Nullable } from '@/types';
import { coerceArray } from '@/utils/coerce-array';
import { useLingui } from '@lingui/react';
import { Stripe } from '@stripe/stripe-js';
import { useQueryClient } from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import { useCallback } from 'react';
import { ProcessPurchaseInput, useProcessPurchase } from './mutations';
import { PurchaseOfferingProduct } from './types';
import { handleSCAFlow } from './stripe/sca';
import { isMembershipProduct } from './utils';

/**
 * Main purchase execution function
 * Flow:
 * 1. Executes purchase operation
 * 2. Checks if SCA is required
 * 3. If SCA is needed, handles the SCA flow and potentially reruns the purchase
 */
async function executePurchase({
  stripe,
  processPurchase,
  paymentMethodId,
  analyticsParentId,
  analyticsContext,
  input
}: {
  stripe: Stripe | null | undefined;
  processPurchase: ReturnType<typeof useProcessPurchase>['mutateAsync'];
  paymentMethodId?: string;
  input: ProcessPurchaseInput;
} & AnalyticsProps) {
  const purchaseResult: Nullable<PurchaseResult> = await processPurchase(input);

  // Check if SCA is required
  const requiresSCA = !!(
    purchaseResult?.requiresAction &&
    compact(purchaseResult.paymentIntents)?.length
  );

  if (requiresSCA) {
    const scaResult = await handleSCAFlow(
      stripe,
      purchaseResult,
      paymentMethodId,
      {
        analyticsParentId,
        analyticsContext
      }
    );
    // Rerun the purchase flow after sca result is retrieved
    return executePurchase({
      stripe,
      processPurchase,
      paymentMethodId,
      analyticsParentId,
      analyticsContext,
      input: { ...input, ...scaResult }
    });
  }
}
/**
 * Main hook for purchasing products
 * Overall flow:
 * 1. Validates user and input
 * 2. Prepares purchase input
 * 3. Executes purchase
 * 4. Checks for SCA and execute it
 * 5. Invalidates relevant queries after success
 */
export function usePurchaseProducts({
  analyticsParentId,
  analyticsContext,
  marketingData
}: AnalyticsProps & {
  marketingData?: string | null;
}) {
  const authStore = useAuthStore();
  const { mutateAsync: processPurchase } = useProcessPurchase();
  const { data: stripe } = useStripeSdk();
  const queryClient = useQueryClient();
  const linguiCtx = useLingui();
  const refreshEntitlements = useRefreshEntitlements();

  const postPurchaseInvalidations = useStableCallback(
    (requiredEntitlements: string[]) => {
      const user = authStore.get.user();
      if (user) {
        // Invalidate relevant queries after successful purchase
        const queries = [
          getSubscriberInfoQueryKey(user.id),
          getPaymentMethodQueryKey(user.id),
          listStripeSubscriptionsQueryKey(user.id),
          listStripeTransactionsQueryKey(user.id),
          getStripeScheduledSubscriptionQueryKey(user.id)
        ];
        queries.forEach((queryKey) =>
          queryClient.invalidateQueries({ queryKey })
        );
      }
      refreshEntitlements(requiredEntitlements);
    }
  );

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
        // Validate user and input
        const user = authStore.get.user();
        if (!user) throw new Error('UNAUTHORIZED');
        if (!offeringProducts.length) throw new Error('NO_PRODUCTS');

        const offeringWithProducts = offeringProducts.filter(
          ({ product }) => product
        );

        // Prepare offer purchase state if offers exist
        if (offeringWithProducts.length) {
          analytics.track(
            'Purchase Start',
            {
              element_id: 'purchase-flow',
              type: 'FORM',
              parent_id: analyticsParentId,
              content_name: analyticsContext?.offering_name,
              context: {
                ...analyticsContext,
                products: offeringWithProducts.map((item) => ({
                  offering_id: item.offeringId,
                  product_id: item.product?.id ?? '',
                  product_name: item.product?.name ?? '',
                  product_description: item.product?.description ?? '',
                  product_namespace: item.product?.productNamespace ?? '',
                  price_id: item.product?.priceId ?? '',
                  billing_interval: item.product?.billingInterval,
                  is_membership: isMembershipProduct(item.product)
                }))
              }
            },
            analyticsContext?.campaign_data
          );
          const input = offeringWithProducts.reduce<ProcessPurchaseInput>(
            (prev, curr) => ({
              ...prev,
              priceIds: [...prev.priceIds, curr.product.priceId],
              billingIntervals: [
                ...prev.billingIntervals,
                curr.product.billingInterval
              ],
              subscriptionGroups: [
                ...prev.subscriptionGroups,
                curr.product.subscriptionGroup
              ],
              offeringIds: [...prev.offeringIds, curr.offeringId]
            }),
            {
              priceIds: [],
              billingIntervals: [],
              subscriptionGroups: [],
              offeringIds: [],
              marketingData,
              offeringStackId,
              campaignId,
              paymentMethodId
            }
          );
          // Execute the purchase flow
          await executePurchase({
            analyticsParentId,
            analyticsContext,
            stripe,
            input,
            processPurchase,
            paymentMethodId
          });

          // Track successful purchase
          analytics.track(
            'Purchase Success',
            {
              element_id: 'purchase-flow',
              type: 'FORM',
              parent_id: analyticsParentId,
              content_name: analyticsContext?.offering_name,
              revenue: 0,
              context: {
                ...analyticsContext,
                products: offeringWithProducts.map((item) => ({
                  offering_id: item.offeringId,
                  product_id: item.product?.id ?? '',
                  product_name: item.product?.name ?? '',
                  product_description: item.product?.description ?? '',
                  price_id: item.product?.priceId ?? '',
                  billing_interval: item.product?.billingInterval,
                  is_membership: isMembershipProduct(item.product)
                }))
              }
            },
            analyticsContext?.campaign_data
          );

          const requiredEntitlements = offeringWithProducts.flatMap(
            ({ product }) =>
              coerceArray(product.entitlements).map((ent) => ent.identifier)
          );
          postPurchaseInvalidations(requiredEntitlements);
        }
      } catch (error) {
        analytics.track(
          'Purchase Error',
          {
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
                billing_interval: item.product?.billingInterval,
                is_membership: isMembershipProduct(item.product)
              }))
            }
          },
          analyticsContext?.campaign_data
        );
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
      processPurchase,
      postPurchaseInvalidations,
      marketingData,
      linguiCtx.i18n
    ]
  );
}
