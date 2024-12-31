import { env } from '$amplify/env/add-payment-method';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { getExternalIdentifierQuery } from '../../../utils/external-identifiers';
import { updateStripePaymentMethod } from '../../../utils/stripe-payment-method';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'AddPaymentMethodHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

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
    const { paymentMethodId: paymentMethodIdInput, email } = event.arguments;

    logger.debug('Fetching user attributes', { username, email });

    const externalIdentifiers = await getExternalIdentifierQuery(
      { owner: username, type: { eq: 'STRIPE_GROWTHDAYINC' } },
      logger
    );

    const existingStripeCustomerId =
      externalIdentifiers?.[0]?.externalIdentifier;

    const { paymentMethod } = await updateStripePaymentMethod({
      logger,
      email,
      username,
      paymentMethodId: paymentMethodIdInput,
      existingStripeCustomerId
    });

    return paymentMethod;
  } catch (error: any) {
    logger.error('Error in AddPaymentMethod handler', { error });
    const stripeErrorCode = error?.code || error?.message;
    throw new Error(stripeErrorCode || 'UNKNOWN_ERROR');
  }
};
