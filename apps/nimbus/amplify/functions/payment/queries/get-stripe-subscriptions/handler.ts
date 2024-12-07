import { env } from '$amplify/env/get-stripe-subscriptions';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import { listProductByStore } from '../../graphql/product';
import { mapStripeSubscriptions } from '../../utils';

const logger = new Logger({
  serviceName: 'GetStripeSubscriptionsHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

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
        listProductByStore(logger)
      ]);

      // Map Stripe subscriptions to our StripeSubscription custom type
      return mapStripeSubscriptions(
        stripe,
        stripeSubscriptions?.data,
        dbProducts
      );
    } catch (error) {
      logger.error('Error in GetStripeSubscriptions handler', { error });
      throw error;
    }
  };
