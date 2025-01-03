import { PaymentIntent } from '@/api/payments/types';
import { Stripe } from '@stripe/stripe-js';

/**
 * Process a single payment intent with Stripe
 * Handles the confirmation flow and error checking
 */
export async function processPaymentIntent(
  stripe: Stripe,
  intent: PaymentIntent,
  paymentMethodId: string | null | undefined
) {
  const confirmMethod =
    intent.type === 'setup' ? stripe.confirmSetup : stripe.confirmPayment;

  const response = await confirmMethod({
    redirect: 'if_required',
    clientSecret: intent.clientSecret!,
    confirmParams: {
      return_url: window.location.href,
      payment_method: paymentMethodId ?? ''
    }
  });

  if (response.error) {
    console.error(response.error);
    throw new Error(response.error.message);
  }
}

/**
 * Process multiple payment intents with Stripe and returns the succeeded ones
 */
export async function processPaymentIntents(
  stripe: Stripe,
  intents: PaymentIntent[],
  paymentMethodId: string | null | undefined
) {
  const confirmedIntents: PaymentIntent[] = [];

  for (let intent of intents) {
    try {
      await processPaymentIntent(stripe, intent, paymentMethodId);
      confirmedIntents.push(intent);
    } catch {
      // Error handling done on parent level
    }
  }

  return confirmedIntents;
}
