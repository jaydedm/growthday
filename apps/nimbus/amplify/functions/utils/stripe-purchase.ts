import { Logger } from '@aws-lambda-powertools/logger';
import Stripe from 'stripe';
import { Schema } from '../../data/resource';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';
import { omitEmptyFields } from '../../utils/omit-empty-fields';
import { getUserAttributes } from './cognito';
import { stripeClient, StripeIntentType } from './stripe';
import { updateStripePaymentMethod } from './stripe-payment-method';

const logger = new Logger({ serviceName: 'StripeService' });
const userPoolId = getEnvVarBySuffix(process.env, 'AUTH_USERPOOL_ID');

export type UserInfo = {
  stripeCustomerId: string;
  paymentMethodId: string;
  uuid: string;
};

export type PurchaseMetadata = {
  campaign_id?: string | null;
  offering_stack_id?: string | null;
  offering_id?: string | null;
  gift_subscription_receiver_email?: string | null;
  gift_subscription_receiver_uuid?: string | null;
  team_id?: string | null;
  team_owner_uuid?: string | null;
  team_owner_email?: string | null;
  campaign_data?: any;
};

export type CreateSubscriptionOptions = {
  priceId: string;
  trialDays: number;
  metadata?: PurchaseMetadata;
  userInfo: UserInfo;
};

export type UpdateStripeSubscriptionOptions = Omit<
  CreateSubscriptionOptions,
  'trialDays'
> & {
  subscription: Stripe.Subscription;
};

export type CreateAndPayInvoiceOptions = Omit<
  CreateSubscriptionOptions,
  'trialDays'
>;

export type IntentResponse = Schema['StripeIntentResponse']['type'];
export type PurchaseResult = Schema['PurchaseResult']['type'];

function mapMetadata(
  userInfo: UserInfo,
  metadata: PurchaseMetadata = {}
): Stripe.MetadataParam {
  logger.debug('Mapping metadata for Stripe operation', {
    userInfo,
    metadata,
    campaign_data: metadata.campaign_data
  });

  const mappedMetadata = omitEmptyFields({
    user_uuid: userInfo.uuid,
    ...metadata,
    ...(metadata.campaign_data
      ? { campaign_data: JSON.stringify(metadata.campaign_data) }
      : {})
  });

  logger.debug('Mapped metadata result', { mappedMetadata });
  return mappedMetadata;
}

export async function getUserInfo(
  logger: Logger,
  username: string,
  inputPaymentMethodId?: string | null
): Promise<UserInfo> {
  logger.debug('Fetching user info from Cognito', {
    username,
    userPoolId,
    timestamp: new Date().toISOString()
  });

  const userAttributes = await getUserAttributes({ userPoolId, username });

  logger.debug('Retrieved user attributes', {
    userAttributes,
    hasStripeCustomerId: !!userAttributes['custom:stripe_customer_id'],
    hasPaymentMethodId: !!userAttributes['custom:stripe_payment_id']
  });

  let {
    'custom:stripe_customer_id': stripeCustomerId,
    'custom:stripe_payment_id': paymentMethodId,
    'custom:uuid': uuid,
    email
  } = userAttributes;

  if (!uuid) {
    logger.error('User UUID not found in user attributes', {
      username,
      userAttributes
    });
    throw new Error('UUID_NOT_FOUND');
  }

  if (inputPaymentMethodId && paymentMethodId !== inputPaymentMethodId) {
    const updateStripePaymentMethodResult = await updateStripePaymentMethod({
      logger,
      paymentMethodId: inputPaymentMethodId,
      existingStripeCustomerId: stripeCustomerId,
      existingPaymentMethodId: paymentMethodId,
      username,
      email
    });

    stripeCustomerId = updateStripePaymentMethodResult.stripeCustomerId;
    paymentMethodId = updateStripePaymentMethodResult.paymentMethodId;
  }

  if (!stripeCustomerId) {
    logger.error('Stripe customer ID not found in user attributes', {
      username,
      userAttributes
    });
    throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
  }

  if (!paymentMethodId) {
    logger.error('Payment method not found in user attributes', {
      username,
      stripeCustomerId,
      userAttributes
    });
    throw new Error('PAYMENT_METHOD_NOT_FOUND');
  }

  const userInfo = {
    stripeCustomerId,
    paymentMethodId,
    uuid
  };

  logger.info('Successfully retrieved user info', { userInfo });
  return userInfo;
}

export function handleStripeSubscriptionSCA(
  subscription: Stripe.Subscription
): IntentResponse | null {
  logger.debug('Checking subscription for SCA requirements', {
    subscriptionId: subscription.id,
    status: subscription.status,
    hasPendingSetupIntent: !!subscription.pending_setup_intent,
    hasLatestInvoice: !!subscription.latest_invoice
  });

  if (subscription.status === 'incomplete') {
    if (subscription.pending_setup_intent) {
      const setupIntent =
        subscription.pending_setup_intent as Stripe.SetupIntent;
      logger.info('Found pending setup intent', {
        setupIntent: {
          id: setupIntent.id,
          status: setupIntent.status,
          hasClientSecret: !!setupIntent.client_secret
        }
      });

      return {
        id: setupIntent.id,
        type: StripeIntentType.SETUP_INTENT,
        clientSecret: setupIntent.client_secret
      };
    }

    if (
      subscription.latest_invoice &&
      typeof subscription.latest_invoice !== 'string' &&
      subscription.latest_invoice.payment_intent &&
      typeof subscription.latest_invoice.payment_intent !== 'string'
    ) {
      const paymentIntent = subscription.latest_invoice
        .payment_intent as Stripe.PaymentIntent;
      logger.info('Found pending payment intent', {
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          hasClientSecret: !!paymentIntent.client_secret
        }
      });

      return {
        id: paymentIntent.id,
        type: StripeIntentType.PAYMENT_INTENT,
        clientSecret: paymentIntent.client_secret
      };
    }
  }

  logger.info('No SCA required for subscription', {
    subscriptionId: subscription.id,
    status: subscription.status
  });
  return null;
}

export async function createStripeSubscription({
  userInfo,
  metadata,
  trialDays,
  priceId
}: CreateSubscriptionOptions) {
  logger.debug('Creating new Stripe subscription', {
    userInfo,
    metadata,
    trialDays,
    priceId
  });

  const stripe = await stripeClient();

  const subscriptionData: Stripe.SubscriptionCreateParams = {
    payment_behavior: 'allow_incomplete',
    expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
    automatic_tax: { enabled: true },
    customer: userInfo.stripeCustomerId,
    items: [{ price: priceId }],
    trial_period_days: trialDays ?? 0,
    default_payment_method: userInfo.paymentMethodId,
    metadata: mapMetadata(userInfo, metadata)
  };

  logger.debug('Subscription creation parameters', { subscriptionData });

  const newSubscription = await stripe.subscriptions.create(subscriptionData);

  logger.info('Stripe subscription created successfully', {
    subscriptionId: newSubscription.id,
    status: newSubscription.status,
    customer: newSubscription.customer,
    items: newSubscription.items.data
  });

  const scaResult = handleStripeSubscriptionSCA(newSubscription);
  logger.debug('SCA check result for new subscription', { scaResult });

  return scaResult;
}

export async function updateStripeSubscription({
  subscription,
  priceId,
  userInfo,
  metadata
}: UpdateStripeSubscriptionOptions) {
  logger.debug('Updating existing Stripe subscription', {
    subscriptionId: subscription.id,
    currentStatus: subscription.status,
    newPriceId: priceId,
    userInfo,
    metadata
  });

  const stripe = await stripeClient();

  const existingItem = subscription.items.data[0];

  const updateData: Stripe.SubscriptionUpdateParams = {
    payment_behavior: 'allow_incomplete',
    expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
    automatic_tax: { enabled: true },
    items: [{ id: existingItem.id, price: priceId }],
    default_payment_method: userInfo.paymentMethodId,
    metadata: mapMetadata(userInfo, metadata),
    cancel_at: ''
  };

  logger.debug('Subscription update parameters', { updateData });

  let updatedSubscription = await stripe.subscriptions.update(
    subscription.id,
    updateData
  );

  logger.info('Stripe subscription updated successfully', {
    subscriptionId: updatedSubscription.id,
    status: updatedSubscription.status,
    items: updatedSubscription.items.data
  });

  const scaResult = handleStripeSubscriptionSCA(updatedSubscription);
  logger.debug('SCA check result for updated subscription', { scaResult });

  return scaResult;
}

export async function verifyPaymentIntent(
  paymentIntentId: string | null | undefined,
  intentType: string | null | undefined
) {
  logger.debug('Starting payment intent verification', {
    paymentIntentId,
    intentType,
    timestamp: new Date().toISOString()
  });

  if (paymentIntentId) {
    const stripe = await stripeClient();

    if (intentType === StripeIntentType.PAYMENT_INTENT) {
      const paymentIntent =
        await stripe.paymentIntents.retrieve(paymentIntentId);
      logger.debug('Retrieved payment intent', {
        paymentIntent: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency
        }
      });

      if (paymentIntent.status !== 'succeeded') {
        logger.error('Payment intent verification failed', {
          paymentIntentId,
          status: paymentIntent.status,
          lastError: paymentIntent.last_payment_error
        });
        throw new Error('PAYMENT_VERIFICATION_FAILED');
      }
    } else if (intentType === StripeIntentType.SETUP_INTENT) {
      const setupIntent = await stripe.setupIntents.retrieve(paymentIntentId);
      logger.debug('Retrieved setup intent', {
        setupIntent: {
          id: setupIntent.id,
          status: setupIntent.status
        }
      });

      if (setupIntent.status !== 'succeeded') {
        logger.error('Setup intent verification failed', {
          setupIntentId: paymentIntentId,
          status: setupIntent.status,
          lastError: setupIntent.last_setup_error
        });
        throw new Error('SETUP_VERIFICATION_FAILED');
      }
    } else {
      logger.error('Invalid intent type for verification', {
        intentType,
        paymentIntentId
      });
      throw new Error('INVALID_INTENT_TYPE');
    }

    logger.info('Payment intent verified successfully', {
      paymentIntentId,
      intentType
    });
  }
}

export function handleStripeInvoiceSCA(
  invoice: Stripe.Invoice
): IntentResponse | null {
  logger.debug('Checking invoice for SCA requirements', {
    invoiceId: invoice.id,
    status: invoice.status,
    hasPaymentIntent: !!invoice.payment_intent
  });

  const intent = invoice.payment_intent as Stripe.PaymentIntent;

  if (intent && intent.status !== 'succeeded') {
    logger.info('Invoice requires SCA', {
      paymentIntent: {
        id: intent.id,
        status: intent.status,
        hasClientSecret: !!intent.client_secret
      }
    });

    return {
      id: intent.id,
      type: 'payment',
      clientSecret: intent.client_secret
    };
  }

  logger.info('No SCA required for invoice', {
    invoiceId: invoice.id,
    status: invoice.status
  });
  return null;
}

export async function createAndPayInvoice({
  priceId,
  userInfo,
  metadata
}: CreateAndPayInvoiceOptions) {
  logger.debug('Creating new invoice', {
    priceId,
    userInfo,
    metadata
  });

  const stripe = await stripeClient();

  const invoiceData = {
    customer: userInfo.stripeCustomerId,
    auto_advance: false,
    default_payment_method: userInfo.paymentMethodId,
    automatic_tax: { enabled: true },
    metadata: mapMetadata(userInfo, metadata)
  };

  logger.debug('Invoice creation parameters', { invoiceData });

  const invoice = await stripe.invoices.create(invoiceData);
  logger.debug('Invoice created', {
    invoiceId: invoice.id,
    status: invoice.status
  });

  const invoiceItem = await stripe.invoiceItems.create({
    customer: userInfo.stripeCustomerId,
    price: priceId,
    invoice: invoice.id
  });

  logger.debug('Invoice item added', {
    invoiceItemId: invoiceItem.id,
    price: invoiceItem.price,
    amount: invoiceItem.amount
  });

  const updatedInvoice = await stripe.invoices.pay(invoice.id, {
    off_session: false,
    expand: [StripeIntentType.PAYMENT_INTENT]
  });

  logger.info('Invoice paid successfully', {
    invoiceId: updatedInvoice.id,
    status: updatedInvoice.status,
    amountPaid: updatedInvoice.amount_paid,
    amountRemaining: updatedInvoice.amount_remaining
  });

  const scaResult = handleStripeInvoiceSCA(updatedInvoice);
  logger.debug('SCA check result for invoice', { scaResult });

  return scaResult;
}
