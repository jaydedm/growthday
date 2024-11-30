import { env } from '$amplify/env/get-stripe-subscriptions';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type Stripe from 'stripe';
import type { Schema } from '../../../../data/resource';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'GetStripePriceHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: Schema['getStripePrice']['functionHandler'] = async (
  event
) => {
  logger.info('GetStripePrice handler started');

  try {
    // Validate that the request is authenticated
    assertAuthValidation(event);

    const { stripePriceId } = event.arguments;

    // Initialize Stripe client
    const stripe = await stripeClient();

    const stripePrice = await stripe.prices.retrieve(stripePriceId, {
      expand: ['product']
    });

    return {
      id: stripePrice.id,
      productId: (stripePrice.product as Stripe.Product).id,
      name: (stripePrice.product as Stripe.Product).name,
      amount: stripePrice.unit_amount ?? 0,
      currency: stripePrice.currency,
      interval: stripePrice.recurring?.interval
    };
  } catch (error) {
    logger.error('Error in GetStripePrice handler', { error });
    throw error;
  }
};
