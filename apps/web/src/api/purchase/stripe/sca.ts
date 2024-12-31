import type { Schema } from '@/schema';
import { AnalyticsProps } from '@/types';
import { Stripe } from '@stripe/stripe-js';
import { compact } from 'lodash-es';
import { PurchaseFlowState, PurchaseResponse } from '../types';
import { processPaymentIntents } from './intent';

/**
 * Handle Strong Customer Authentication (SCA) flow
 * This is triggered when additional authentication is required for a payment
 * 1. Processes all payment intents
 * 2. Updates the purchase state based on the responses
 */
export async function handleSCAFlow(
  stripe: Stripe | null | undefined,
  responses: PurchaseResponse[],
  paymentMethodId: string | null | undefined,
  analyticsProps: AnalyticsProps
): Promise<PurchaseFlowState> {
  analytics.track('SCA Flow Start', {
    element_id: 'sca-flow',
    type: 'FORM',
    parent_id: analyticsProps.analyticsParentId,
    context: {
      ...analyticsProps.analyticsContext,
      has_payment_method: !!paymentMethodId,
      response_types: responses.map((r) => r.type),
      total_payment_intents: responses.reduce(
        (acc, r) => acc + (r.result?.paymentIntents?.length || 0),
        0
      )
    }
  });

  if (!stripe) throw new Error('STRIPE_NOT_INITIALIZED');

  const result: PurchaseFlowState = {};

  for (const response of responses) {
    const paymentIntents = compact(response.result?.paymentIntents);
    if (!paymentIntents.length) continue;

    analytics.track('SCA Intent Processing', {
      element_id: 'sca-flow',
      type: 'FORM',
      parent_id: analyticsProps.analyticsParentId,
      context: {
        ...analyticsProps.analyticsContext,
        response_type: response.type,
        intent_count: paymentIntents.length
      }
    });

    try {
      const confirmedIntents = await processPaymentIntents(
        stripe,
        paymentIntents,
        paymentMethodId
      );

      if (confirmedIntents.length) {
        // Update state based on product type (membership or offer)
        if (response.type === 'membership') {
          const [intent] = confirmedIntents;
          result.subscription = {
            ...(response.input as Schema['updateSubscription']['args']),
            paymentIntentId: intent.id,
            intentType: intent.type
          };

          analytics.track('SCA Intent Confirmed', {
            element_id: 'sca-flow',
            type: 'FORM',
            parent_id: analyticsProps.analyticsParentId,
            context: {
              ...analyticsProps.analyticsContext,
              response_type: 'membership',
              intent_id: intent.id,
              intent_type: intent.type
            }
          });
        } else {
          result.offers = {
            ...(response.input as Schema['purchaseOffer']['args']),
            stripeIntentClientSecrets: confirmedIntents.map(
              (pi) => pi.clientSecret!
            ),
            stripeIntentIds: confirmedIntents.map((pi) => pi.id!),
            stripeIntentTypes: confirmedIntents.map((pi) => pi.type!)
          };

          analytics.track('SCA Intent Confirmed', {
            element_id: 'sca-flow',
            type: 'FORM',
            parent_id: analyticsProps.analyticsParentId,
            context: {
              ...analyticsProps.analyticsContext,
              response_type: 'offer',
              confirmed_intents: confirmedIntents.map((intent) => ({
                id: intent.id,
                type: intent.type
              }))
            }
          });
        }
      }
    } catch (error) {
      analytics.track('SCA Intent Error', {
        element_id: 'sca-flow',
        type: 'FORM',
        parent_id: analyticsProps.analyticsParentId,
        context: {
          ...analyticsProps.analyticsContext,
          error: error instanceof Error ? error.message : 'Unknown error',
          response_type: response.type
        }
      });
      throw error;
    }
  }

  analytics.track('SCA Flow Complete', {
    element_id: 'sca-flow',
    type: 'FORM',
    parent_id: analyticsProps.analyticsParentId,
    context: {
      ...analyticsProps.analyticsContext,
      has_offers: !!result.offers,
      has_membership: !!result.subscription,
      total_confirmed_intents:
        (result.offers?.stripeIntentIds?.length || 0) +
        (result.subscription ? 1 : 0)
    }
  });

  return result;
}
