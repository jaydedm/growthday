import { env } from '$amplify/env/get-payment-method';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getExternalIdentifierQuery } from '../../../utils/external-identifiers';
import { mapStripePaymentMethod } from '../../../utils/stripe';
import { getStripeDefaultPaymentMethod } from '../../../utils/stripe-payment-method';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'GetPaymentMethodHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handler for the getPaymentMethod query.
 * Retrieves the current payment method details for the authenticated user.
 *
 * @param event - The AppSync event containing the query details and user identity.
 * @returns The payment method details.
 * @throws Error if the user's Stripe information is not found or if there's an issue retrieving the payment method.
 */
export const handler: Schema['getPaymentMethod']['functionHandler'] = async (
  event
) => {
  logger.info('GetPaymentMethod handler started');

  try {
    // Validate that the request is authenticated
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;

    logger.debug('Fetching user attributes', { username });

    const externalIdentifiers = await getExternalIdentifierQuery(
      { owner: username, type: { eq: 'STRIPE_GROWTHDAYINC' } },
      logger
    );

    const stripeCustomerId = externalIdentifiers?.[0]?.externalIdentifier;

    // Check if all required Stripe information is present
    if (!stripeCustomerId) {
      logger.error('Missing Stripe information in user attributes');
      throw new Error('STRIPE_INFO_NOT_FOUND');
    }

    const { paymentMethod } = await getStripeDefaultPaymentMethod({
      logger,
      stripeCustomerId
    });

    if (!paymentMethod) {
      return null;
    }

    // Map Stripe payment method to our PaymentMethod type
    return mapStripePaymentMethod(paymentMethod);
  } catch (error) {
    logger.error('Error in GetPaymentMethod handler', { error });
    throw error;
  }
};
