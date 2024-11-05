import { env } from '$amplify/env/get-stripe-subscriptions';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import type Stripe from 'stripe';

const logger = new Logger({
  serviceName: 'GetStripeSubscriptionsHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Converts the time in seconds to iso date sting
 *
 * @param input - Time in seconds
 * @returns ISO date string
 */
function toDateString(input?: number | null) {
  return input ? new Date(input * 1000).toISOString() : null;
}

/**
 * Maps a Stripe Subscription object to our StripeSubscription custom type.
 *
 * @param subscription - The Subscription object from Stripe
 * @param productsMap - Stripe products map by product id
 * @returns Our StripeSubscription custom object
 */
export function mapSubscription(
  subscription: Stripe.Subscription,
  productsMap: Record<string, Stripe.Product>
): Schema['StripeSubscription']['type'] {
  return {
    id: subscription.id,
    status: subscription.status,
    periodStart: toDateString(subscription.current_period_start),
    periodEnd: toDateString(subscription.current_period_end),
    trialStart: toDateString(subscription.trial_start),
    trialEnd: toDateString(subscription.trial_end),
    canceledAt: toDateString(subscription.canceled_at),
    endedAt: toDateString(subscription.ended_at),
    createdAt: toDateString(subscription.created),
    startDate: toDateString(subscription.start_date),

    lineItems: subscription.items.data.map(
      (item): Schema['StripeSubscriptionLineItem']['type'] => {
        const product = productsMap[item.price.product as string];
        return {
          id: item.id,
          priceId: item.price.id,
          interval: item.price.recurring?.interval,
          amount: item.price.unit_amount || 0,
          currency: item.price.currency,
          quantity: item.quantity || 1,
          productId: item.price.product as string,
          productName: product?.name,
          productImage: product?.images[0]
        };
      }
    )
  };
}

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for the GetStripeSubscriptions query.
 * Retrieves a list of active, canceled, expired and trial subscriptions for the authenticated user from Stripe.
 *
 * @param event - The AppSync event containing the query details and user identity.
 * @returns An array of StripeSubscription objects representing paid invoices.
 * @throws Error if the user's Stripe customer ID is not found or if there's an issue retrieving the invoices.
 */
export const handler: Schema['getStripeSubscriptions']['functionHandler'] =
  async (event) => {
    logger.info('GetStripeSubscriptions handler started');

    try {
      // Validate that the request is authenticated
      assertAuthValidation(event);
      const { username } = event.identity as AppSyncIdentityCognito;

      logger.debug('Fetching user attributes', { username, userPoolId });

      // Retrieve user attributes from Cognito
      const userAttributes = await getUserAttributes({
        userPoolId,
        username
      });

      const { 'custom:stripe_customer_id': stripeCustomerId } = userAttributes;

      if (!stripeCustomerId) {
        logger.error('Stripe customer ID not found');
        throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
      }

      // Initialize Stripe client
      const stripe = await stripeClient();

      // Fetch all subscriptions for a customer from Stripe
      const stripeSubscriptions = await stripe.subscriptions.list({
        customer: stripeCustomerId,
        status: 'all',
        limit: 100
      });

      // We only need active, canceled, trialing, paused and past_due subscriptions
      // Stripe only allow one filter at a time, so we need to fetch all and filter locally
      const filteredSubscriptions = stripeSubscriptions.data.filter(
        (subscription) =>
          ['active', 'canceled', 'trialing', 'past_due'].includes(
            subscription.status
          )
      );

      // Fetch products to get their name. We cannot expand products in subscriptions list as stripe does not allow
      // expansion to more that 4 levels deep.
      const productIds = filteredSubscriptions.flatMap((subscription) =>
        subscription.items.data.map((item) => item.price.product as string)
      );
      const products = await stripe.products.list({ ids: productIds });

      // Map products by id for a quick loop while looping in subscription items
      const productsMap = products.data.reduce<Record<string, Stripe.Product>>(
        (prev, curr) => ({
          ...prev,
          [curr.id]: curr
        }),
        {}
      );

      // Map Stripe subscriptions to our StripeSubscription custom type
      const subscriptions: Schema['StripeSubscription']['type'][] =
        filteredSubscriptions.map((subscription) =>
          mapSubscription(subscription, productsMap)
        );

      return subscriptions;
    } catch (error) {
      logger.error('Error in GetStripeSubscriptions handler', { error });
      throw error;
    }
  };
