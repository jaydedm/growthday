import { env } from '$amplify/env/get-stripe-subscriptions';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type Stripe from 'stripe';
import type { Schema } from '../../../../data/resource';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'GetStripeSubscriptionProratedAmountHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler: Schema['getStripeSubscriptionProratedAmount']['functionHandler'] =
  async (event) => {
    logger.info('StripeSubscriptionProratedAmount handler started');

    try {
      // Validate that the request is authenticated
      assertAuthValidation(event);
      const { stripePriceId, newQuantity, subscriptionId, subscriptionItemId } =
        event.arguments;

      // Retrieve the subscription
      const stripe = await stripeClient();

      // Build the upcoming invoice parameters
      const invoiceUpcomingParams: Stripe.InvoiceRetrieveUpcomingParams = {
        subscription: subscriptionId,
        subscription_items: [
          {
            id: subscriptionItemId,
            price: stripePriceId,
            quantity: newQuantity
          }
        ],
        subscription_proration_behavior: 'always_invoice'
      };

      // Get the upcoming invoice
      const invoice = await stripe.invoices.retrieveUpcoming(
        invoiceUpcomingParams
      );

      return {
        totalInCents: invoice.total,
        subTotalInCents: invoice.subtotal,
        taxInCents: invoice.tax || 0
      };
    } catch (error) {
      logger.error('Error in StripeSubscriptionProratedAmount handler', {
        error
      });
      throw error;
    }
  };
