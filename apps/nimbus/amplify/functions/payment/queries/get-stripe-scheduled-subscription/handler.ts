import { env } from '$amplify/env/get-stripe-subscriptions';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { EnumProductSubscriptionGroup } from '../../../../strapi-data-sync/functions/sqs/strapi';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { toDateString } from '../../../../utils/to-date-string';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import { listProductByStore } from '../../graphql/product';
import Stripe from 'stripe';

const logger = new Logger({
  serviceName: 'GetStripeScheduledSubscription',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for the GetStripeScheduledSubscription query.
 * Retrieves a future scheduled stripe subscription by schedule id.
 *
 * @param event - The AppSync event containing the query details and user identity.
 * @returns An array of StripeSubscription objects representing paid invoices.
 * @throws Error if the user's Stripe customer ID is not found or if there's an issue retrieving the invoices.
 */
export const handler: Schema['getStripeScheduledSubscription']['functionHandler'] =
  async (event) => {
    logger.info('GetStripeScheduledSubscription handler started');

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

      const { scheduleId } = event.arguments;

      if (!scheduleId) {
        logger.error('Schedule ID not found');
        throw new Error('SCHEDULE_ID_NOT_FOUND');
      }

      // Initialize Stripe client
      const stripe = await stripeClient();

      const [schedule, dbProducts] = await Promise.all([
        stripe.subscriptionSchedules.retrieve(scheduleId, {
          expand: ['phases.items.price.product']
        }),
        listProductByStore(logger, {
          subscriptionGroup: EnumProductSubscriptionGroup.MEMBERSHIP_PLANS
        })
      ]);

      logger.debug('Stripe schedule retrieved', {
        scheduleId,
        dbProducts,
        schedule,
        stripeCustomerId
      });

      if (!schedule) {
        logger.warn('Scheduled subscriptions not found', {
          scheduleId
        });
        return null;
      }

      if (schedule.customer !== stripeCustomerId) {
        logger.warn('Scheduled subscriptions belongs to another user', {
          scheduleId,
          customerId: stripeCustomerId
        });
        return null;
      }

      // Find next subscription update
      const nextPhase = schedule.phases.find(
        (phase) =>
          phase.start_date > (schedule.current_phase?.start_date ?? 0) &&
          phase.end_date > (schedule.current_phase?.end_date ?? 0)
      );

      if (!nextPhase) {
        logger.warn('No next phase available in the schedule', {
          scheduleId,
          customerId: stripeCustomerId
        });
        return null;
      }

      // We add only one line item per subscription in membership
      const phaseItem = nextPhase.items[0];
      const stripePrice = phaseItem.price as Stripe.Price;
      const stripeProduct = stripePrice.product as Stripe.Product;
      const dbProduct = dbProducts.find(
        (dbProduct) => dbProduct.priceId === stripePrice.id
      );

      if (!stripePrice || !dbProduct || !stripeProduct) {
        logger.warn('No stripe price or related db or stripe product found', {
          scheduleId,
          customerId: stripeCustomerId
        });
        return null;
      }

      // Map Stripe subscription schedule to our StripeSubscription custom type
      return {
        id: schedule.id,
        status: schedule.status,
        periodStart: toDateString(nextPhase.start_date),
        periodEnd: toDateString(nextPhase.end_date),
        canceledAt: toDateString(schedule.canceled_at),
        releasedAt: toDateString(schedule.released_at),
        createdAt: toDateString(schedule.created),
        product: dbProduct,
        item: {
          id: stripePrice.id,
          name: stripeProduct.name,
          priceId: stripePrice.id,
          interval: stripePrice.recurring?.interval,
          amount: stripePrice.unit_amount || 0,
          currency: stripePrice.currency,
          quantity: phaseItem.quantity || 1
        }
      } as Schema['StripeSubscriptionSchedule']['type'];
    } catch (error) {
      logger.error('Error in GetStripeScheduledSubscription handler', {
        error
      });
      throw error;
    }
  };
