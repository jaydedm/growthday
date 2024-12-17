import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';
import { updateUserAttributes } from './cognito';
import { mapStripePaymentMethod, stripeClient } from './stripe';

export type UpdateStripePaymentMethodOptions = {
  logger: Logger;
  existingPaymentMethodId?: string;
  paymentMethodId: string;
  existingStripeCustomerId?: string;
  email?: string;
  username: string;
};

const userPoolId = getEnvVarBySuffix(process.env, 'AUTH_USERPOOL_ID');
const errorCode = 'CUSTOMER_TAX_LOCATION_INVALID';

export async function updateStripePaymentMethod({
  logger,
  existingPaymentMethodId,
  paymentMethodId,
  existingStripeCustomerId,
  email,
  username
}: UpdateStripePaymentMethodOptions) {
  let stripeCustomerId = existingStripeCustomerId;

  // Initialize Stripe client
  const stripe = await stripeClient();

  if (!stripeCustomerId) {
    logger.info('Creating new Stripe customer', { paymentMethodId });

    const customer = await stripe.customers.create({
      payment_method: paymentMethodId,
      invoice_settings: { default_payment_method: paymentMethodId },
      email,
      expand: ['tax']
    });

    stripeCustomerId = customer.id;
    logger.debug('Stripe customer created', { stripeCustomerId });

    logger.info(
      'Update user attribute with stripe customer id instantly for next usage'
    );

    await updateUserAttributes(
      { userPoolId, username },
      {
        'custom:stripe_customer_id': stripeCustomerId
      }
    );

    if (customer?.tax?.automatic_tax === 'unrecognized_location') {
      logger.error('Unrecognized tax location for new customer', {
        stripeCustomerId
      });

      throw new Error(errorCode);
    }
  } else {
    logger.info('Attaching payment method to existing customer', {
      stripeCustomerId,
      paymentMethodId
    });

    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: stripeCustomerId
    });

    logger.debug('Payment method attached', { stripeCustomerId });
  }

  logger.info('Updating customer default payment method', {
    stripeCustomerId
  });

  const customer = await stripe.customers.update(stripeCustomerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
    expand: ['tax']
  });

  if (customer.tax?.automatic_tax === 'unrecognized_location') {
    logger.error('Unrecognized tax location for customer', {
      stripeCustomerId
    });

    logger.info(
      'Reverting default payment method and detaching payment method',
      {
        stripeCustomerId,
        paymentMethodId
      }
    );

    await Promise.all([
      existingPaymentMethodId
        ? stripe.customers.update(stripeCustomerId, {
            invoice_settings: {
              default_payment_method: existingPaymentMethodId
            }
          })
        : Promise.resolve(),
      stripe.paymentMethods.detach(paymentMethodId)
    ]);

    throw new Error(errorCode);
  }

  logger.debug('Updating Cognito user attributes', { username });

  const [paymentMethod] = await Promise.all([
    stripe.paymentMethods.retrieve(paymentMethodId),
    updateUserAttributes(
      { userPoolId, username },
      {
        'custom:stripe_payment_id': paymentMethodId
      }
    )
  ]);

  logger.info('Payment method update process completed', {
    stripeCustomerId,
    paymentMethodId
  });

  return {
    paymentMethod: mapStripePaymentMethod(paymentMethod),
    stripeCustomerId,
    paymentMethodId
  };
}
