import { Logger } from '@aws-lambda-powertools/logger';
import Stripe from 'stripe';
import { Schema } from '../../data/resource';
import {
  EnumProductStore,
  EnumProductSubscriptionGroup
} from '../../strapi-data-sync/functions/sqs/strapi';
import { getEnvVarBySuffix } from '../../utils/get-env-var-by-suffix';
import { keyBy } from '../../utils/key-by';
import { omitEmptyFields } from '../../utils/omit-empty-fields';
import { listProductByStore } from '../payment/graphql/product';
import { getUserAttributes } from './cognito';
import { getExternalIdentifierQuery } from './external-identifiers';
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
  stripePrice: Stripe.Price;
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
  inputPaymentMethodId: string,
  skipStripeCheck?: boolean
): Promise<UserInfo> {
  logger.debug('Fetching user info from Cognito', {
    username,
    userPoolId,
    timestamp: new Date().toISOString(),
    skipStripeCheck
  });

  const [userAttributes, externalIdentifiers] = await Promise.all([
    getUserAttributes({ userPoolId, username }),
    getExternalIdentifierQuery(
      { owner: username, type: { eq: 'STRIPE_GROWTHDAYINC' } },
      logger
    )
  ]);

  let stripeCustomerId = externalIdentifiers?.[0]?.externalIdentifier;
  let paymentMethodId: string | undefined;

  logger.debug('Retrieved user attributes', {
    userAttributes,
    hasStripeCustomerId: !!stripeCustomerId
  });

  let { 'custom:uuid': customUuid, email } = userAttributes;

  // If UUID not found, fallback to username
  // for 3.0 users, customUuid = username
  // for 2.0 users, customUuid will always exists
  const uuid = customUuid || username;

  if (!uuid) {
    logger.error('User UUID not found in user attributes', {
      username,
      userAttributes
    });
    throw new Error('UUID_NOT_FOUND');
  }

  if (!skipStripeCheck) {
    try {
      const updateStripePaymentMethodResult = await updateStripePaymentMethod({
        logger,
        paymentMethodId: inputPaymentMethodId,
        existingStripeCustomerId: stripeCustomerId,
        username,
        email
      });

      stripeCustomerId = updateStripePaymentMethodResult.stripeCustomerId;
      paymentMethodId = updateStripePaymentMethodResult.paymentMethodId;
    } catch (error: any) {
      logger.error('Error updating stripe payment method', {
        username,
        userAttributes,
        inputPaymentMethodId,
        stripeCustomerId,
        email,
        message: error.message
      });
      throw error;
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
  }

  const userInfo = {
    stripeCustomerId: stripeCustomerId ?? '',
    paymentMethodId: paymentMethodId ?? '',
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

export const intervalDaysMap: Record<Stripe.Price.Recurring.Interval, number> =
  {
    day: 1,
    week: 7,
    month: 30,
    year: 365
  };

export async function getSubscriptionSchedule({
  id,
  createIfNotFound,
  subscriptionId
}: {
  id?: string | null;
  createIfNotFound?: boolean | null;
  subscriptionId?: string | null;
}) {
  const stripe = await stripeClient();
  let schedule: Stripe.SubscriptionSchedule | undefined;
  let phase: Stripe.SubscriptionScheduleUpdateParams.Phase | undefined;

  if (id) {
    schedule = await stripe.subscriptionSchedules.retrieve(id);
  } else if (createIfNotFound && subscriptionId) {
    schedule = await stripe.subscriptionSchedules.create({
      from_subscription: subscriptionId
    });
  }

  if (schedule) {
    const foundPhase = schedule.phases.find(
      (phase) =>
        phase.start_date === schedule?.current_phase?.start_date &&
        phase.end_date === schedule.current_phase.end_date
    );

    if (foundPhase) {
      phase = {
        start_date: foundPhase.start_date,
        items: foundPhase.items.map((item) => ({
          price: item.price as string
        }))
      };
    }
  }

  return {
    schedule,
    phase
  };
}

export function isSubscriptionDowngrade(
  existingPrice: Stripe.Price,
  newPrice: Stripe.Price
) {
  if (existingPrice.recurring && newPrice.recurring) {
    if (existingPrice.product === newPrice.product) {
      return (
        intervalDaysMap[existingPrice.recurring.interval] >
        intervalDaysMap[newPrice.recurring.interval]
      );
    } else {
      return (existingPrice.unit_amount ?? 0) > (newPrice.unit_amount ?? 0);
    }
  }

  return false;
}

export async function updateStripeSubscription({
  subscription,
  priceId,
  stripePrice,
  userInfo,
  metadata
}: UpdateStripeSubscriptionOptions) {
  logger.info('Starting Stripe subscription update process', {
    subscriptionId: subscription.id,
    newPriceId: priceId,
    currentStatus: subscription.status,
    metadata
  });

  const stripe = await stripeClient();
  const existingItem = subscription.items.data[0];
  const updatedMetadata: PurchaseMetadata = {
    ...subscription.metadata,
    ...mapMetadata(userInfo, metadata)
  };

  // Special handling for trial subscriptions
  if (subscription.status === 'trialing') {
    logger.debug('Processing trial subscription update', {
      subscriptionId: subscription.id
    });

    const updateData: Stripe.SubscriptionUpdateParams = {
      cancel_at: '',
      payment_behavior: 'allow_incomplete',
      expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
      items: [{ id: existingItem.id, price: priceId }],
      default_payment_method: userInfo.paymentMethodId,
      metadata: updatedMetadata,
      trial_end: 'now'
    };

    logger.debug('Trial subscription update parameters', {
      subscriptionId: subscription.id,
      updateParams: updateData
    });

    try {
      const updatedSubscription = await stripe.subscriptions.update(
        subscription.id,
        updateData
      );

      logger.info('Trial subscription updated successfully', {
        subscriptionId: updatedSubscription.id,
        newStatus: updatedSubscription.status
      });

      const scaResult = handleStripeSubscriptionSCA(updatedSubscription);

      logger.debug('SCA check completed', {
        subscriptionId: subscription.id,
        scaRequired: !!scaResult
      });

      return scaResult;
    } catch (error: any) {
      logger.error('Failed to update trial subscription', {
        subscriptionId: subscription.id,
        error: error instanceof Error ? error.message : 'Unknown error',
        code: error.code
      });
      throw error;
    }
  }

  // Regular subscription update process
  logger.debug('Starting regular subscription update process', {
    subscriptionId: subscription.id
  });

  try {
    // Fetch necessary price and schedule information
    const { schedule, phase } = await getSubscriptionSchedule({
      id: subscription.schedule as string
    });

    const isDowngrade = isSubscriptionDowngrade(
      existingItem.price,
      stripePrice
    );

    logger.info('Price comparison', {
      subscriptionId: subscription.id,
      isDowngrade,
      existingPrice: existingItem.price,
      newPrice: stripePrice
    });

    if (isDowngrade) {
      return await handleSubscriptionDowngrade({
        subscription,
        priceId,
        userInfo,
        metadata: updatedMetadata,
        schedule,
        phase
      });
    } else {
      return await handleSubscriptionUpgrade({
        subscription,
        priceId,
        userInfo,
        metadata: updatedMetadata,
        existingItem,
        schedule,
        phase
      });
    }
  } catch (error: any) {
    logger.error('Subscription update failed', {
      subscriptionId: subscription.id,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      code: error.code
    });
    throw error;
  }
}

/**
 * Handles subscription downgrade logic
 */
async function handleSubscriptionDowngrade({
  subscription,
  priceId,
  userInfo,
  metadata,
  schedule,
  phase
}: {
  subscription: Stripe.Subscription;
  priceId: string;
  userInfo: UserInfo;
  metadata?: PurchaseMetadata;
  schedule?: Stripe.SubscriptionSchedule | null;
  phase?: Stripe.SubscriptionScheduleUpdateParams.Phase | null;
}): Promise<null> {
  const stripe = await stripeClient();
  logger.debug('Processing subscription downgrade', {
    subscriptionId: subscription.id
  });

  // Create schedule if it doesn't exist
  if (!schedule) {
    logger.debug('Creating new subscription schedule', {
      subscriptionId: subscription.id
    });

    const subSchedule = await getSubscriptionSchedule({
      createIfNotFound: true,
      subscriptionId: subscription.id
    });
    schedule = subSchedule.schedule;
    phase = subSchedule.phase;

    logger.info('New subscription schedule created', {
      subscriptionId: subscription.id,
      scheduleId: schedule?.id
    });
  }

  if (!schedule || !phase) {
    logger.error('Failed to retrieve subscription schedule', {
      subscriptionId: subscription.id
    });
    throw Error('STRIPE_SUBSCRIPTION_SCHEDULE_NOT_FOUND');
  }

  // Update schedule for future downgrade
  const updatedSchedule = await stripe.subscriptionSchedules.update(
    schedule.id,
    {
      metadata,
      default_settings: {
        default_payment_method: userInfo.paymentMethodId
      },
      end_behavior: 'release',
      phases: [
        {
          ...phase,
          iterations: 1
        },
        {
          metadata,
          default_payment_method: userInfo.paymentMethodId,
          items: [{ price: priceId }]
        }
      ]
    }
  );

  logger.info('Subscription downgrade scheduled successfully', {
    subscriptionId: subscription.id,
    scheduleId: updatedSchedule.id
  });

  return null;
}

/**
 * Handles subscription upgrade logic
 */
async function handleSubscriptionUpgrade({
  subscription,
  priceId,
  userInfo,
  metadata,
  existingItem,
  schedule,
  phase
}: {
  subscription: Stripe.Subscription;
  priceId: string;
  userInfo: UserInfo;
  metadata?: PurchaseMetadata;
  existingItem: Stripe.SubscriptionItem;
  schedule?: Stripe.SubscriptionSchedule | null;
  phase?: Stripe.SubscriptionScheduleUpdateParams.Phase | null;
}) {
  const stripe = await stripeClient();
  logger.debug('Processing subscription upgrade', {
    subscriptionId: subscription.id
  });

  if (schedule && phase) {
    logger.debug('Updating existing subscription schedule for upgrade', {
      subscriptionId: subscription.id,
      scheduleId: schedule.id
    });

    const updatedSchedule = await stripe.subscriptionSchedules.update(
      schedule.id,
      {
        metadata,
        default_settings: {
          default_payment_method: userInfo.paymentMethodId
        },
        end_behavior: 'release',
        phases: [
          {
            ...phase,
            end_date: 'now'
          },
          {
            start_date: 'now',
            metadata,
            default_payment_method: userInfo.paymentMethodId,
            items: [{ price: priceId }]
          }
        ]
      }
    );

    logger.info('Subscription schedule updated for upgrade', {
      subscriptionId: subscription.id,
      scheduleId: updatedSchedule.id
    });

    return null;
  }

  logger.debug('Performing immediate subscription upgrade', {
    subscriptionId: subscription.id
  });

  const updateData: Stripe.SubscriptionUpdateParams = {
    cancel_at: '',
    payment_behavior: 'allow_incomplete',
    expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
    items: [{ id: existingItem.id, price: priceId }],
    default_payment_method: userInfo.paymentMethodId,
    metadata
  };

  const updatedSubscription = await stripe.subscriptions.update(
    subscription.id,
    updateData
  );

  logger.info('Subscription upgraded successfully', {
    subscriptionId: updatedSubscription.id,
    status: updatedSubscription.status
  });

  const scaResult = handleStripeSubscriptionSCA(updatedSubscription);

  logger.debug('SCA check completed for upgrade', {
    subscriptionId: subscription.id,
    scaRequired: !!scaResult
  });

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

export async function findCurrentMembershipSubscription(
  stripeCustomerId: string
) {
  logger.debug('Finding current membership subscription', { stripeCustomerId });

  const stripe = await stripeClient();
  const [stripeSubscriptions, dbProducts] = await Promise.all([
    stripe.subscriptions.list({
      customer: stripeCustomerId,
      limit: 100
    }),
    listProductByStore(logger, {
      store: EnumProductStore.STRIPE_GROWTHDAYINC,
      subscriptionGroup: EnumProductSubscriptionGroup.MEMBERSHIP_PLANS
    })
  ]);

  logger.debug('Retrieved stripe and db data', {
    subscriptionCount: stripeSubscriptions.data.length,
    productCount: dbProducts.length
  });

  const productsByStripeId = keyBy(dbProducts, 'priceId');
  const subscription = stripeSubscriptions.data.find((subscription) =>
    subscription.items.data.some((item) => productsByStripeId[item.price.id])
  );

  logger.debug('Found membership subscription', { subscription });
  return subscription;
}
