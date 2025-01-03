import { PurchaseResult } from '@/api/payments/types';
import { AnalyticsProps } from '@/types';
import { Stripe } from '@stripe/stripe-js';
import compact from 'lodash-es/compact';
import { processPaymentIntents } from './intent';

type SCAFlowResult = {
  stripeIntentIds: string[];
  stripeIntentTypes: string[];
  stripeIntentClientSecrets: string[];
};

/**
 * Handle Strong Customer Authentication (SCA) flow
 * This is triggered when additional authentication is required for a payment
 * 1. Processes all payment intents
 * 2. Updates the purchase state based on the responses
 */
export async function handleSCAFlow(
  stripe: Stripe | null | undefined,
  purchaseResult: PurchaseResult,
  paymentMethodId: string | null | undefined,
  analyticsProps: AnalyticsProps
): Promise<SCAFlowResult> {
  if (!stripe) throw new Error('STRIPE_NOT_INITIALIZED');

  analytics.track('SCA Flow Start', {
    element_id: 'sca-flow',
    type: 'FORM',
    parent_id: analyticsProps.analyticsParentId,
    context: {
      ...analyticsProps.analyticsContext,
      has_payment_method: !!paymentMethodId,
      intent_types:
        purchaseResult.paymentIntents?.map((intent) => intent?.type) ?? [],
      total_payment_intents: purchaseResult.paymentIntents?.length ?? 0
    }
  });

  const paymentIntents = compact(purchaseResult.paymentIntents);

  try {
    const confirmedIntents = await processPaymentIntents(
      stripe,
      paymentIntents,
      paymentMethodId
    );

    if (!confirmedIntents.length) {
      throw new Error('SCA_FAILED');
    }

    analytics.track('SCA Flow Complete', {
      element_id: 'sca-flow',
      type: 'FORM',
      parent_id: analyticsProps.analyticsParentId,
      context: {
        ...analyticsProps.analyticsContext,
        confirmed_intents: confirmedIntents.map((intent) => ({
          id: intent.id,
          type: intent.type
        })),
        total_confirmed_intents: confirmedIntents.length
      }
    });

    return confirmedIntents.reduce<SCAFlowResult>(
      (prev, curr) => ({
        stripeIntentIds: [
          ...prev.stripeIntentIds,
          ...(curr.id ? [curr.id] : [])
        ],
        stripeIntentTypes: [
          ...prev.stripeIntentTypes,
          ...(curr.type ? [curr.type] : [])
        ],
        stripeIntentClientSecrets: [
          ...prev.stripeIntentClientSecrets,
          ...(curr.clientSecret ? [curr.clientSecret] : [])
        ]
      }),
      {
        stripeIntentIds: [],
        stripeIntentClientSecrets: [],
        stripeIntentTypes: []
      }
    );
  } catch (error) {
    analytics.track('SCA Intent Error', {
      element_id: 'sca-flow',
      type: 'FORM',
      parent_id: analyticsProps.analyticsParentId,
      context: {
        ...analyticsProps.analyticsContext,
        has_payment_method: !!paymentMethodId,
        intent_types:
          purchaseResult.paymentIntents?.map((intent) => intent?.type) ?? [],
        total_payment_intents: purchaseResult.paymentIntents?.length ?? 0,

        error: error instanceof Error ? error.message : 'Unknown error'
      }
    });
    throw error;
  }
}
