import Stripe from 'stripe';
import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import type { Schema } from '../../data/resource';

let stripeInstance: Stripe | null = null;

export enum StripeSubscriptionStatus {
  ACTIVE = 'active',
  TRIALING = 'trialing'
}

export enum StripeIntentType {
  SETUP_INTENT = 'setup_intent',
  PAYMENT_INTENT = 'payment_intent'
}

/**
 * Creates and returns a Stripe client instance.
 *
 * @returns A Promise that resolves to a Stripe instance.
 * @throws Error if the Stripe API key is not found.
 */
export const stripeClient = async (): Promise<Stripe> => {
  if (!stripeInstance) {
    // If not initialized, retrieve the API key from SSM Parameter Store
    const apiKey = await getParameter(
      '/amplify/nimbus/function/prod/stripe/api-key'
    );
    if (!apiKey) {
      throw new Error('Stripe API key not found');
    }
    stripeInstance = new Stripe(apiKey, { maxNetworkRetries: 3 });
  }
  return stripeInstance;
};

/**
 * Maps a Stripe PaymentMethod object to our PaymentMethod type.
 *
 * @param stripePaymentMethod - The PaymentMethod object from Stripe
 * @returns Our PaymentMethod object
 */
export function mapStripePaymentMethod(
  stripePaymentMethod: Stripe.PaymentMethod
): Schema['PaymentMethod']['type'] {
  return {
    id: stripePaymentMethod.id,
    brand: stripePaymentMethod.card?.brand ?? '',
    last4: stripePaymentMethod.card?.last4 ?? '',
    expMonth: stripePaymentMethod.card?.exp_month ?? 0,
    expYear: stripePaymentMethod.card?.exp_year ?? 0,
    name: stripePaymentMethod.billing_details?.name ?? '',
    address: {
      line1: stripePaymentMethod.billing_details?.address?.line1 ?? '',
      line2: stripePaymentMethod.billing_details?.address?.line2 ?? '',
      city: stripePaymentMethod.billing_details?.address?.city ?? '',
      state: stripePaymentMethod.billing_details?.address?.state ?? '',
      zip: stripePaymentMethod.billing_details?.address?.postal_code ?? '',
      country: stripePaymentMethod.billing_details?.address?.country ?? ''
    }
  };
}
