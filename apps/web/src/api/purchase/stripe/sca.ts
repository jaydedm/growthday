import type { Schema } from '@/schema';
import { Stripe } from '@stripe/stripe-js';
import { compact } from 'lodash-es';
import { PurchaseFlowState, PurchaseResponse } from '../types';
import { processPaymentIntent, processPaymentIntents } from './intent';

/**
 * Handle Strong Customer Authentication (SCA) flow
 * This is triggered when additional authentication is required for a payment
 * 1. Processes all payment intents
 * 2. Updates the purchase state based on the responses
 */
export async function handleSCAFlow(
  stripe: Stripe | null | undefined,
  responses: PurchaseResponse[],
  paymentMethodId?: string
): Promise<PurchaseFlowState> {
  if (!stripe) throw new Error('STRIPE_NOT_INITIALIZED');

  const result: PurchaseFlowState = {};

  for (const response of responses) {
    const paymentIntents = compact(response.result?.paymentIntents);
    if (!paymentIntents.length) continue;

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
      } else {
        result.offers = {
          ...(response.input as Schema['purchaseOffer']['args']),
          stripeIntentClientSecrets: confirmedIntents.map(
            (pi) => pi.clientSecret!
          ),
          stripeIntentIds: confirmedIntents.map((pi) => pi.id!),
          stripeIntentInvoiceIds: confirmedIntents.map((pi) => pi.invoiceId!),
          stripeIntentTypes: confirmedIntents.map((pi) => pi.type!),
          stripeIntentOfferIds: confirmedIntents.map((pi) => pi.offerId!)
        };
      }
    }
  }

  if (!result.offers && !result.subscription) {
    throw new Error('PAYMENT_VERIFICATION_FAILED');
  }

  return result;
}
