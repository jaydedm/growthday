import { Logger } from '@aws-lambda-powertools/logger';
import { Stripe } from 'stripe';
import { createExternalIdentifierQuery } from './external-identifiers';
import { mapStripePaymentMethod, stripeClient } from './stripe';

const errorCode = 'CUSTOMER_TAX_LOCATION_INVALID';

type AttachPaymentMethodOptions = {
  logger: Logger;
  paymentMethodId: string;
  stripeCustomerId: string;
};
async function attachPaymentMethod({
  logger,
  paymentMethodId,
  stripeCustomerId
}: AttachPaymentMethodOptions) {
  // Initialize Stripe client
  const stripe = await stripeClient();

  const { customer: existingCustomer, paymentMethod: existingPaymentMethod } =
    await getStripeDefaultPaymentMethod({
      logger,
      stripeCustomerId
    });
  const existingPaymentMethodId = existingPaymentMethod?.id;

  if (existingPaymentMethodId === paymentMethodId) {
    logger.info('New payment method id is same, skipping update', {
      stripeCustomerId,
      paymentMethodId,
      existingPaymentMethodId
    });

    return existingCustomer;
  }

  logger.info('Attaching payment method to existing customer', {
    stripeCustomerId,
    paymentMethodId
  });

  await stripe.paymentMethods.attach(paymentMethodId, {
    customer: stripeCustomerId
  });

  logger.debug(
    'Payment method attached, Updating customer default payment method',
    { stripeCustomerId }
  );

  const customer = await stripe.customers.update(stripeCustomerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
    expand: ['tax', 'invoice_settings.default_payment_method']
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

  return customer;
}

export type CreateStripeCustomerOptions = {
  logger: Logger;
  paymentMethodId: string;
  email: string;
  username: string;
};
export async function createStripeCustomer({
  logger,
  paymentMethodId,
  email,
  username
}: CreateStripeCustomerOptions) {
  logger.info('Creating new Stripe customer', { paymentMethodId });

  // Initialize Stripe client
  const stripe = await stripeClient();

  const customer = await stripe.customers.create({
    payment_method: paymentMethodId,
    invoice_settings: { default_payment_method: paymentMethodId },
    email,
    expand: ['tax', 'invoice_settings.default_payment_method']
  });

  const stripeCustomerId = customer.id;

  logger.debug('Stripe customer created', { stripeCustomerId });

  logger.info(
    'Update user external ids with stripe customer id instantly for next usage'
  );

  await createExternalIdentifierQuery(
    {
      externalIdentifier: customer.id,
      type: 'STRIPE_GROWTHDAYINC',
      owner: username
    },
    logger
  );

  if (customer?.tax?.automatic_tax === 'unrecognized_location') {
    logger.error('Unrecognized tax location for new customer', {
      stripeCustomerId
    });

    throw new Error(errorCode);
  }

  return customer as Stripe.Customer;
}

export type GetStripeDefaultPaymentMethodOptions = {
  logger: Logger;
  stripeCustomerId: string;
};
export async function getStripeDefaultPaymentMethod({
  logger,
  stripeCustomerId
}: GetStripeDefaultPaymentMethodOptions) {
  logger.debug('Fetching payment methods from stripe', {
    stripeCustomerId
  });

  // Initialize Stripe client
  const stripe = await stripeClient();

  const stripeCustomer = (await stripe.customers.retrieve(stripeCustomerId, {
    expand: ['invoice_settings.default_payment_method']
  })) as Stripe.Customer;

  logger.debug('Stripe customer retrieved', { stripeCustomer });

  const defaultPaymentMethod = stripeCustomer?.invoice_settings
    ?.default_payment_method as Stripe.PaymentMethod;

  logger.info('Default payment methods retrieved', { defaultPaymentMethod });

  return {
    customer: stripeCustomer,
    paymentMethod: defaultPaymentMethod
  };
}

export type UpdateStripePaymentMethodOptions = {
  logger: Logger;
  paymentMethodId: string;
  existingStripeCustomerId?: string;
  email: string;
  username: string;
};
export async function updateStripePaymentMethod({
  logger,
  paymentMethodId,
  existingStripeCustomerId,
  email,
  username
}: UpdateStripePaymentMethodOptions) {
  logger.info('Updating method update process started', {
    paymentMethodId,
    existingStripeCustomerId,
    email,
    username
  });

  let customer: Stripe.Customer;
  if (existingStripeCustomerId) {
    customer = await attachPaymentMethod({
      logger,
      paymentMethodId,
      stripeCustomerId: existingStripeCustomerId
    });
  } else {
    customer = await createStripeCustomer({
      logger,
      paymentMethodId,
      email,
      username
    });
  }

  const paymentMethod = customer.invoice_settings
    .default_payment_method as Stripe.PaymentMethod;

  logger.info('Payment method update process completed', {
    stripeCustomerId: customer.id,
    paymentMethodId: paymentMethod.id
  });

  return {
    paymentMethod: mapStripePaymentMethod(paymentMethod),
    stripeCustomerId: customer.id,
    paymentMethodId: paymentMethod.id
  };
}
