import { env } from '$amplify/env/update-payment-method';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getExternalIdentifierQuery } from '../../../utils/external-identifiers';
import { stripeClient } from '../../../utils/stripe';
import { updateStripePaymentMethod } from '../../../utils/stripe-payment-method';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'UpdatePaymentMethodHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

async function updateSubscriptions(
  stripeCustomerId: string,
  paymentMethodId: string
) {
  const stripe = await stripeClient();
  logger.debug('Updating subscriptions with new payment method', {
    stripeCustomerId,
    paymentMethodId
  });

  const subscriptions = await stripe.subscriptions.list({
    customer: stripeCustomerId,
    status: 'active'
  });

  if (subscriptions.data.length === 0) {
    logger.info('No active subscriptions found for the customer', {
      stripeCustomerId
    });
  }

  await Promise.all(
    subscriptions.data.map((subscription) =>
      stripe.subscriptions.update(subscription.id, {
        default_payment_method: paymentMethodId
      })
    )
  );

  logger.info('Updated all active subscriptions', { stripeCustomerId });
}

/**
 * Handler for the updatePaymentMethod mutation.
 * Updates the user's payment method and sets it as the default for all active subscriptions.
 *
 * @param event - The AppSync event containing the mutation arguments and user identity.
 * @returns The updated payment method details.
 * @throws Error if the user's Stripe customer ID is not found or if there's an issue updating the payment method.
 */
export const handler: Schema['updatePaymentMethod']['functionHandler'] = async (
  event
) => {
  logger.info('UpdatePaymentMethod handler started');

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

    const { stripeCustomerId, paymentMethodId, paymentMethod } =
      await updateStripePaymentMethod({
        logger,
        email,
        username,
        paymentMethodId: paymentMethodIdInput,
        existingStripeCustomerId
      });

    await updateSubscriptions(stripeCustomerId, paymentMethodId);

    logger.info('Subscriptions updated successfully', {
      username,
      paymentMethodId
    });

    return paymentMethod;
  } catch (error: any) {
    logger.error('Error in UpdatePaymentMethod handler', { error });
    const stripeErrorCode = error?.code || error?.message;
    throw new Error(stripeErrorCode || 'UNKNOWN_ERROR');
  }
};
