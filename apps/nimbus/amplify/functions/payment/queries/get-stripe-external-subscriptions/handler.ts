import { env } from '$amplify/env/get-stripe-external-subscriptions';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { compact } from '../../../../utils/compact';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import { listGiftRecipients } from '../../graphql/gift-recipients';
import { listProductByStore } from '../../graphql/product';
import { listTeamMembers } from '../../graphql/team-members';
import { mapStripeSubscriptions } from '../../utils';

const logger = new Logger({
  serviceName: 'GetStripeExternalSubscriptionsHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for the GetStripeExternalSubscriptions query.
 * Retrieves a list of active, canceled, expired and trial subscriptions for the authenticated user from Stripe.
 *
 * @param event - The AppSync event containing the query details and user identity.
 * @returns An array of StripeSubscription objects representing paid invoices.
 * @throws Error if the user's Stripe customer ID is not found or if there's an issue retrieving the invoices.
 */
export const handler: Schema['getStripeExternalSubscriptions']['functionHandler'] =
  async (event) => {
    logger.info('GetStripeExternalSubscriptions handler started');

    try {
      // Validate that the request is authenticated
      assertAuthValidation(event);
      const { username, sub } = event.identity as AppSyncIdentityCognito;

      // Initialize Stripe client
      const stripe = await stripeClient();

      const [giftRecipients, teamMembers, dbProducts] = await Promise.all([
        listGiftRecipients(logger, { owner: sub }),
        listTeamMembers(logger, { owner: sub }),
        listProductByStore(logger)
      ]);

      const subscriptionIds = compact([
        ...giftRecipients.map((recipient) => recipient.subscriptionId),
        ...teamMembers
          .filter((member) => member.subscriptionState === 'ACTIVE')
          .map((member) => member.team.subscriptionId)
      ]);

      const stripeSubscriptions = await Promise.all(
        subscriptionIds.map((subscriptionId) =>
          stripe.subscriptions.retrieve(subscriptionId)
        )
      );

      // Map Stripe subscriptions to our StripeSubscription custom type
      return mapStripeSubscriptions(stripe, stripeSubscriptions, dbProducts);
    } catch (error) {
      logger.error('Error in GetStripeExternalSubscriptions handler', {
        error
      });
      throw error;
    }
  };
