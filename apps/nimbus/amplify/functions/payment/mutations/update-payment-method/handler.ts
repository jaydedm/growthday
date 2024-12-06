import { env } from '$amplify/env/update-payment-method';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import Stripe from 'stripe';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import {
  getUserAttributes,
  updateUserAttributes
} from '../../../utils/cognito';
import { mapStripePaymentMethod, stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'UpdatePaymentMethodHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

async function updateSubscriptions(
  stripe: Stripe,
  stripeCustomerId: string,
  paymentMethodId: string
) {
  // Update all active subscriptions with the new payment method
  const subscriptions = await stripe.subscriptions.list({
    customer: stripeCustomerId,
    status: 'active'
  });
  await Promise.all(
    subscriptions.data.map((subscription) =>
      stripe.subscriptions.update(subscription.id, {
        default_payment_method: paymentMethodId
      })
    )
  );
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
    const { paymentMethodId } = event.arguments;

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

    // Attach new payment method to customer
    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: stripeCustomerId
    });

    // Update customer's default payment method
    await stripe.customers.update(stripeCustomerId, {
      invoice_settings: { default_payment_method: paymentMethodId }
    });

    // Parallelizing the API calls to reduce timeout
    const [paymentMethod] = await Promise.all([
      stripe.paymentMethods.retrieve(paymentMethodId),
      updateUserAttributes(
        { userPoolId, username },
        {
          'custom:stripe_payment_id': paymentMethodId
        }
      ),
      updateSubscriptions(stripe, stripeCustomerId, paymentMethodId)
    ]);

    // Map Stripe payment method to our PaymentMethod type
    return mapStripePaymentMethod(paymentMethod);
  } catch (error) {
    logger.error('Error in UpdatePaymentMethod handler', { error });
    throw error;
  }
};
