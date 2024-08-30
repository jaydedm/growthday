// @ts-ignore
import { env } from '$amplify/env/update-payment-method';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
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

    const {
      'custom:stripe_customer_id': stripeCustomerId,
      'custom:stripe_payment_id': oldPaymentMethodId
    } = userAttributes;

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

    // Update all active subscriptions with the new payment method
    const subscriptions = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      status: 'active'
    });
    for (const subscription of subscriptions.data) {
      await stripe.subscriptions.update(subscription.id, {
        default_payment_method: paymentMethodId
      });
    }

    // Update user attributes in Cognito with the new payment method information
    await updateUserAttributes(
      { userPoolId, username },
      {
        'custom:stripe_payment_id': paymentMethodId
      }
    );

    // Retrieve the updated payment method details from Stripe
    const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);

    // Map Stripe payment method to our PaymentMethod type
    return mapStripePaymentMethod(paymentMethod);
  } catch (error) {
    logger.error('Error in UpdatePaymentMethod handler', { error });
    throw error;
  }
};
