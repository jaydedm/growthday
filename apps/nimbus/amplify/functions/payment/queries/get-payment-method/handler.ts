// @ts-ignore
import { env } from '$amplify/env/get-payment-method';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { mapStripePaymentMethod, stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'GetPaymentMethodHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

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

    logger.debug('Fetching user attributes', { username, userPoolId });

    // Retrieve user attributes from Cognito
    const userAttributes = await getUserAttributes({
      userPoolId,
      username
    });

    // Extract Stripe-related information from user attributes
    const {
      'custom:stripe_customer_id': stripeCustomerId,
      'custom:stripe_payment_id': paymentMethodId
    } = userAttributes;

    // Check if all required Stripe information is present
    if (!stripeCustomerId || !paymentMethodId) {
      logger.error('Missing Stripe information in user attributes');
      throw new Error('STRIPE_INFO_NOT_FOUND');
    }

    // Initialize Stripe client
    const stripe = await stripeClient();

    // Retrieve payment method details from Stripe
    const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);

    // Map Stripe payment method to our PaymentMethod type
    return mapStripePaymentMethod(paymentMethod);
  } catch (error) {
    logger.error('Error in GetPaymentMethod handler', { error });
    throw error;
  }
};
