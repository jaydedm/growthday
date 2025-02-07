import { Stripe } from 'stripe';
import {
  createBrazeAttributes,
  createCustomEvent,
  createPurchaseEvent,
  determineSubscriptionStatus
} from '../../common/utils/braze';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore
} from '../../common/types/types-braze';
import { logger } from './handler';
import { getSSMParameter } from '../../common/utils/ssm-utils';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { getActiveEntitlements } from '../../common/client/revenuecat-client';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { isVideoOrAudioProduct } from '../../common/entitlements';
import { UserProfile } from '../../common/types/types-cognito';
import {
  toBrazeEventTypeForPurchase,
  mapInvoiceToProduct,
  mapSubscriptionToProduct,
  getSubscriptionExpiry
} from '../../common/utils/stripe';
import { createCognitoUser } from '../../common/utils/cognito';
import { createUserExternalIdentifier } from '../../common/mutations/create-user-external-identifier';
import { listUserSubscriptionBySubscriptionId } from '../../common/queries/list-user-subscription';
import { createUserSubscription } from '../../common/mutations/create-user-subscription';
import { createUserTransaction } from '../../common/mutations/create-user-transaction';
import { NimbusProduct } from '../../common/client/nimbus-client';
import { fetchUserProfileFromCognitoByEmail } from '../../common/client/cognito-client';

// Initialize Stripe with RevenueCat API key from SSM Parameter Store
const stripe = new Stripe(
  await getSSMParameter('/config/growthday_prod/kajabi.stripe.key')
);

/**
 * Processes Kajabi Stripe webhook events for payment and subscription management
 * Handles user creation, entitlement granting, and Braze event tracking
 * @param webhookEvent - The incoming webhook event from Stripe
 */
export async function processKajabiStripeWebhook(webhookEvent: any) {
  const props = webhookEvent.detail.properties;
  const type = props.type;
  const object = props.data.object;
  const timestamp = new Date(props.created * 1000);

  const customerId = object.customer;
  if (!customerId) {
    throw new Error('No customer ID in webhook event');
  }

  const stripeCustomer = (await stripe.customers.retrieve(
    customerId
  )) as Stripe.Customer;
  if (!stripeCustomer?.email) {
    throw new Error('Stripe Customer Email not found');
  }

  const userProfile = await getUserProfile(stripeCustomer);
  if (!userProfile) {
    throw new Error(`User profile not found for customer: ${customerId}`);
  }

  let purchaseEvents = [];
  let customEvents = [];
  let membershipStatus = undefined;
  let activeEntitlements = [];

  switch (type) {
    case 'invoice.paid': {
      const { purchaseEvents: pe, customEvents: ce } = await handlePaidInvoice(
        object,
        userProfile,
        timestamp
      );
      purchaseEvents = pe;
      customEvents = ce;

      if (!object.subscription) {
        membershipStatus = determineSubscriptionStatus(
          await stripe.subscriptions.retrieve(object.subscription)
        );
      }
      break;
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const { events, membershipStatus: ms } = await handleSubscriptionUpdate(
        object,
        userProfile,
        timestamp
      );
      purchaseEvents = events.purchaseEvents;
      customEvents = events.customEvents;
      membershipStatus = ms;
      break;
    }

    default:
      logger.info('Ignoring unhandled webhook type', { type });
      return;
  }

  activeEntitlements = await getActiveEntitlements(userProfile.uuid);
  const brazeAttributes = createBrazeAttributes(
    userProfile,
    activeEntitlements,
    membershipStatus
  );

  await postBrazeUserTrack({
    attributes: [brazeAttributes],
    events: customEvents,
    purchases: purchaseEvents
  });
}

// Retrieves or creates user profile from Cognito or API Service
async function getUserProfile(stripeCustomer: Stripe.Customer) {
  let userProfile: UserProfile | null =
    await fetchUserProfileFromCognitoByEmail(stripeCustomer.email ?? '');

  if (!userProfile) {
    const cognitoUser = await createCognitoUser(
      stripeCustomer.email ?? '',
      stripeCustomer.name ?? ''
    );
    userProfile = cognitoUser.userProfile;

    await createUserExternalIdentifier(
      {
        owner: cognitoUser.username,
        externalIdentifier: userProfile.uuid,
        type: 'UUID'
      },
      logger
    );
  }
  return userProfile;
}

async function handlePaidInvoice(
  invoice: Stripe.Invoice,
  userProfile: UserProfile,
  timestamp: Date
) {
  const subscription = invoice.subscription
    ? await stripe.subscriptions.retrieve(invoice.subscription as string)
    : null;

  const isManualInvoice = !invoice.subscription;
  const product = await mapInvoiceToProduct(
    invoice,
    BrazeStore.STRIPE_GROWTHDAY
  );

  if (invoice.subscription && subscription) {
    await handleSubscriptionCreation(subscription, userProfile, product);
    await createTransactionRecord(invoice, subscription, userProfile, product);
  }

  const entitlement = product.entitlements[0].identifier;
  if (!entitlement) {
    throw new Error(`Product ${product.productId} is missing entitlement`);
  }

  await grantRevenueCatEntitlement(
    entitlement,
    isManualInvoice,
    userProfile,
    subscription
  );

  return generateEvents(
    invoice,
    subscription,
    isManualInvoice,
    product,
    userProfile,
    timestamp
  );
}

async function handleSubscriptionCreation(
  subscription: Stripe.Subscription,
  userProfile: UserProfile,
  product: NimbusProduct
) {
  const existingSubscription = await listUserSubscriptionBySubscriptionId(
    logger,
    subscription.id
  );

  if (!existingSubscription) {
    await createUserSubscription(
      {
        owner: userProfile.username,
        subscriptionId: subscription.id,
        status: 'ACTIVE',
        purchaseDate: new Date(
          subscription.current_period_start * 1000
        ).toISOString(),
        productId: product.productId
      },
      logger
    );
  }
}

async function createTransactionRecord(
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription,
  userProfile: UserProfile,
  product: NimbusProduct
) {
  await createUserTransaction(
    {
      owner: userProfile.username,
      productId: product.productId,
      price: invoice.amount_paid / 100,
      currency: invoice.currency,
      store: BrazeStore.STRIPE_GROWTHDAY,
      transactionDate: new Date(invoice.created * 1000).toISOString(),
      userSubscriptionId: subscription.id
    },
    logger
  );
}

async function grantRevenueCatEntitlement(
  entitlement: string,
  isManualInvoice: boolean,
  userProfile: UserProfile,
  subscription: Stripe.Subscription | null
) {
  await grantEntitlement(
    userProfile.uuid,
    entitlement,
    isManualInvoice
      ? 'lifetime'
      : {
          endTime: getSubscriptionExpiry(subscription?.current_period_end)
        }
  );
  await updateCustomerAttributes(userProfile);
}

function generateEvents(
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription | null,
  isManualInvoice: boolean,
  product: NimbusProduct,
  userProfile: UserProfile,
  timestamp: Date
) {
  const eventType = isManualInvoice
    ? BrazeEventName.NON_SUBSCRIPTION_PURCHASE
    : toBrazeEventTypeForPurchase(invoice, subscription);

  const events: {
    purchaseEvents: BrazePurchase[];
    customEvents: BrazeCustomEvent[];
  } = {
    purchaseEvents: [],
    customEvents: []
  };

  const metadata = subscription ? subscription.metadata : invoice.metadata;

  if (eventType) {
    if (!(eventType === BrazeEventName.TRIAL_STARTED && subscription)) {
      events.purchaseEvents.push(
        createPurchaseEvent(
          userProfile,
          invoice,
          eventType,
          product,
          metadata,
          BrazeStore.STRIPE_GROWTHDAY,
          timestamp
        )
      );
    }
    events.customEvents.push(
      createCustomEvent(
        userProfile,
        eventType,
        product,
        metadata,
        BrazeStore.STRIPE_GROWTHDAY,
        timestamp
      )
    );
  }

  return events;
}

async function handleSubscriptionUpdate(
  subscription: Stripe.Subscription,
  userProfile: UserProfile,
  timestamp: Date
) {
  const eventType =
    subscription.status === 'canceled'
      ? BrazeEventName.EXPIRATION
      : subscription.cancel_at_period_end
        ? BrazeEventName.CANCELLATION
        : null;

  const product = await mapSubscriptionToProduct(
    subscription,
    BrazeStore.STRIPE_GROWTHDAY
  );

  const events: {
    purchaseEvents: BrazePurchase[];
    customEvents: BrazeCustomEvent[];
  } = {
    purchaseEvents: [],
    customEvents: []
  };

  if (eventType) {
    events.customEvents.push(
      createCustomEvent(
        userProfile,
        eventType,
        product,
        subscription.metadata,
        BrazeStore.STRIPE_GROWTHDAY,
        timestamp
      )
    );
  }

  return {
    events,
    product,
    membershipStatus: !isVideoOrAudioProduct(product)
      ? determineSubscriptionStatus(subscription)
      : null
  };
}
