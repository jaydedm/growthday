import { env } from '$amplify/env/get-stripe-subscriptions';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { compact } from '../../../../utils/compact';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { keyBy } from '../../../../utils/key-by';
import { toDateString } from '../../../../utils/to-date-string';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import type Stripe from 'stripe';
import { listProductBySource, ProductBySource } from '../../graphql/product';

const logger = new Logger({
  serviceName: 'GetStripeSubscriptionsHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Maps a Stripe Subscription object to our StripeSubscription custom type.
 *
 * @param stripeSubscriptions - Subscription list from Stripe
 * @param stripeProductsMap - Stripe product object map by id
 * @param dbProductsMap - Appsync product object map by productId
 * @returns Our StripeSubscription custom object array
 */
export function mapStripeSubscriptions(
  stripeSubscriptions: Stripe.Subscription[],
  stripeProductsMap: Record<string, Stripe.Product>,
  dbProductsMap: Record<string, ProductBySource>
): Schema['StripeSubscription']['type'][] {
  const mappedSubscriptions =
    stripeSubscriptions.flatMap((subscription) =>
      subscription.items.data.map((item) => {
        const stripeProduct = stripeProductsMap?.[item.price.product as string];
        const dbProduct = dbProductsMap?.[item.price.id as string];

        if (!stripeProduct || !dbProduct) return null;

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
          product: dbProduct,
          item: {
            id: item.id,
            name: stripeProduct.name,
            priceId: item.price.id,
            interval: item.price.recurring?.interval,
            amount: item.price.unit_amount || 0,
            currency: item.price.currency,
            quantity: item.quantity || 1
          }
        } as Schema['StripeSubscription']['type'];
      })
    ) ?? [];

  // Filter out null values
  return compact(mappedSubscriptions);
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

      const [stripeSubscriptions, dbProducts] = await Promise.all([
        stripe.subscriptions.list({
          customer: stripeCustomerId,
          status: 'all',
          limit: 100
        }),
        listProductBySource(logger)
      ]);

      // We only need active, canceled, trialing, paused and past_due subscriptions
      // Stripe only allow one filter at a time, so we need to fetch all and filter locally
      const filteredStripeSubscriptions =
        stripeSubscriptions?.data?.filter((subscription) =>
          ['active', 'canceled', 'trialing', 'past_due'].includes(
            subscription.status
          )
        ) ?? [];

      const dbProductsMap = keyBy(
        dbProducts?.listProductBySource?.items,
        'stripePriceId'
      );

      // Fetch products to get their name. We cannot expand products in subscriptions list as stripe does not allow
      // expansion to more that 4 levels deep.
      const stripeProductIds = filteredStripeSubscriptions.flatMap(
        (subscription) =>
          subscription.items.data.map((item) => item.price.product as string)
      );

      const stripeProducts = await stripe.products.list({
        ids: stripeProductIds
      });

      const stripeProductsMap = keyBy(stripeProducts?.data, 'id');

      // Map Stripe subscriptions to our StripeSubscription custom type
      return mapStripeSubscriptions(
        filteredStripeSubscriptions,
        stripeProductsMap,
        dbProductsMap
      );
    } catch (error) {
      logger.error('Error in GetStripeSubscriptions handler', { error });
      throw error;
    }
  };
