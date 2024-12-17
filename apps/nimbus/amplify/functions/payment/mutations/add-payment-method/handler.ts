import { env } from '$amplify/env/add-payment-method';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { updateStripePaymentMethod } from '../../../utils/stripe-payment-method';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'AddPaymentMethodHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Handler for the addPaymentMethod mutation.
 * Adds a new payment method for the authenticated user and sets it as the default.
 *
 * @param event - The AppSync event containing the mutation arguments and user identity.
 * @returns The newly added payment method details.
 * @throws Error if there's an issue adding the payment method or updating user attributes.
 */
export const handler: Schema['addPaymentMethod']['functionHandler'] = async (
  event
) => {
  logger.info('AddPaymentMethod handler started');

  try {
    // Validate that the request is authenticated
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;
    const { paymentMethodId } = event.arguments;

    logger.debug('Fetching user attributes', { username, userPoolId });

    // Retrieve user attributes from Cognito
    const userAttributes = await getUserAttributes({
      userPoolId,
      username
    });

    logger.debug('User attributes retrieved', { username, userAttributes });

    const {
      'custom:stripe_customer_id': existingStripeCustomerId,
      'custom:stripe_payment_id': existingPaymentMethodId,
      email
    } = userAttributes;

    const { paymentMethod } = await updateStripePaymentMethod({
      logger,
      email,
      username,
      existingPaymentMethodId,
      paymentMethodId,
      existingStripeCustomerId
    });

    return paymentMethod;
  } catch (error: any) {
    logger.error('Error in AddPaymentMethod handler', { error });
    const stripeErrorCode = error?.code || error?.message;
    throw new Error(stripeErrorCode || 'UNKNOWN_ERROR');
  }
};
