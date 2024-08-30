// @ts-ignore
import { env } from '$amplify/env/add-payment-method';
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

    // Initialize Stripe client
    const stripe = await stripeClient();

    let { 'custom:stripe_customer_id': stripeCustomerId } = userAttributes;

    // If the user doesn't have a Stripe customer ID, create a new customer
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        payment_method: paymentMethodId,
        email: userAttributes.email
      });
      stripeCustomerId = customer.id;
    } else {
      // If the user already has a Stripe customer ID, attach the new payment method
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: stripeCustomerId
      });
      // Set the new payment method as the default for the customer
      await stripe.customers.update(stripeCustomerId, {
        invoice_settings: { default_payment_method: paymentMethodId }
      });
    }

    // Update user attributes in Cognito with the new Stripe information
    await updateUserAttributes(
      { userPoolId, username },
      {
        'custom:stripe_customer_id': stripeCustomerId,
        'custom:stripe_payment_id': paymentMethodId
      }
    );

    // Retrieve the newly added payment method details from Stripe
    const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);

    // Map Stripe payment method to our PaymentMethod type
    return mapStripePaymentMethod(paymentMethod);
  } catch (error) {
    logger.error('Error in AddPaymentMethod handler', { error });
    throw error;
  }
};
