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
  BrazeStore,
  BrazeUserAttributes
} from '../../common/types/types-braze';
import { MembershipStatus } from '../../common/types/types-revenue-cat';
import { logger } from './handler';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { getActiveEntitlements } from '../../common/client/revenuecat-client';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { isVideoOrAudioProduct } from '../../common/entitlements';
import { getUserProfileFromApiService } from '../../common/client/api-service-client';
import { UserProfile } from '../../common/types/types-cognito';
import { fetchUserProfileFromCognitoByEmail } from '../../common/client/cognito-client';
import {
  toBrazeEventTypeForPurchase,
  getMetadata,
  mapInvoiceToProduct,
  mapSubscriptionToProduct,
  toBrazeEventTypeForUpdate,
  toCustomerId,
  getSubscriptionExpiry
} from '../../common/utils/stripe';
import { stripeClient } from '../../common/client/stripe-client';

/**
 * We process just a small subset of Stripe events:
 * - `InvoicePaidEvent`: trial / subscription / one time offer purchase
 * - `CustomerSubscriptionDeletedEvent`: trial cancellation / subscription expiration
 * - `CustomerSubscriptionUpdatedEvent`: cancellation
 *
 * These should cover all flow that we need to sync to RevenueCat and Braze.
 */
type StripeSupportedEvent =
  | Stripe.CustomerSubscriptionUpdatedEvent
  | Stripe.CustomerSubscriptionDeletedEvent
  | Stripe.InvoicePaidEvent;

interface ProcessingResult {
  customEvents: BrazeCustomEvent[];
  membershipStatus: MembershipStatus | undefined;
  purchaseEvents: BrazePurchase[];
  userProfile: UserProfile;
}

export async function processStripeWebhook(webhookEvent: any): Promise<void> {
  const props = webhookEvent.detail.properties as StripeSupportedEvent;
  const type = props.type;
  const object = props.data.object;
  const timestamp = new Date(props.created * 1000);

  const customerId = toCustomerId(object.customer);

  // Get user profile first
  // If not found fetch from 3.0 Cognito
  const stripeCustomer = (await stripeClient.customers.retrieve(
    customerId
  )) as Stripe.Customer;

  if (!stripeCustomer?.email) {
    throw new Error('Stripe Customer Email not found');
  }

  let userProfile: UserProfile | null =
    await fetchUserProfileFromCognitoByEmail(stripeCustomer.email);
  if (!userProfile) {
    //Fetch from 2.0 API first
    userProfile = await getUserProfileFromApiService(customerId);
  }

  if (!userProfile) {
    throw new Error(`User profile not found for customer: ${customerId}`);
  }

  let processingResult: ProcessingResult;

  // Handle different webhook types
  switch (type) {
    case 'invoice.paid': {
      processingResult = await handleInvoicePaid(
        object as Stripe.Invoice,
        userProfile,
        timestamp
      );
      break;
    }
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      processingResult = await handleSubscriptionUpdate(
        object as Stripe.Subscription,
        userProfile,
        type as Stripe.Event.Type,
        timestamp
      );
      break;
    }

    default:
      logger.info('Ignoring unhandled webhook type', { type });
      return;
  }

  await postToBraze(processingResult);
}

async function handleInvoicePaid(
  invoice: Stripe.Invoice,
  profile: UserProfile,
  timestamp: Date
): Promise<ProcessingResult> {
  let userUuid = profile.uuid;
  let userProfile: UserProfile | null = profile;

  const customEvents: BrazeCustomEvent[] = [];
  const purchaseEvents: BrazePurchase[] = [];

  const subscription = invoice.subscription
    ? await stripeClient.subscriptions.retrieve(invoice.subscription as string)
    : null;

  logger.info('Retrieved Stripe subscription', {
    subscription
  });

  const giftReceiverEmail = getMetadata(
    subscription,
    'gift_subscription_receiver_email'
  );

  if (giftReceiverEmail) {
    userProfile = await fetchUserProfileFromCognitoByEmail(giftReceiverEmail);
    if (!userProfile) {
      throw new Error(
        `User profile not found for customer: ${giftReceiverEmail}`
      );
    }
    userUuid = userProfile.uuid;
  }

  const isManualInvoice = !invoice.subscription;

  const product = await mapInvoiceToProduct(
    invoice,
    BrazeStore.STRIPE_GROWTHDAYINC
  );

  const entitlement = product.entitlements[0].identifier;
  if (!entitlement) {
    throw new Error(`Product ${product.productId} is missing entitlement`);
  }

  // Grant entitlement in RevenueCat
  await grantEntitlement(
    userUuid,
    entitlement,
    isManualInvoice
      ? 'lifetime'
      : {
          endTime: getSubscriptionExpiry(subscription?.current_period_end)
        }
  );

  await updateCustomerAttributes(userProfile);

  // Generate purchase event
  const eventType = isManualInvoice
    ? BrazeEventName.NON_SUBSCRIPTION_PURCHASE
    : toBrazeEventTypeForPurchase(invoice, subscription);

  const metadata = subscription ? subscription.metadata : invoice.metadata;

  if (eventType) {
    // Purchase event only for:
    // INITIAL_PURCHASE, TRIAL_CONVERTED, NON_SUBSCRIPTION_PURCHASE
    if (!(eventType == BrazeEventName.TRIAL_STARTED && subscription)) {
      purchaseEvents.push(
        createPurchaseEvent(
          userProfile,
          invoice,
          eventType,
          product,
          metadata,
          BrazeStore.STRIPE_GROWTHDAYINC,
          timestamp
        )
      );
    }
    customEvents.push(
      createCustomEvent(
        userProfile,
        eventType,
        product,
        metadata,
        BrazeStore.STRIPE_GROWTHDAYINC,
        timestamp
      )
    );
  }

  // Get membership status only for subscription-based invoices
  const membershipStatus =
    !isManualInvoice && subscription
      ? determineSubscriptionStatus(subscription)
      : undefined;

  return {
    customEvents,
    membershipStatus,
    purchaseEvents,
    userProfile
  };
}

async function handleSubscriptionUpdate(
  subscription: Stripe.Subscription,
  userProfile: UserProfile,
  type: Stripe.Event.Type,
  timestamp: Date
) {
  const customEvents: BrazeCustomEvent[] = [];
  const purchaseEvents: BrazePurchase[] = [];

  // Generate appropriate custom event based on subscription state
  const eventType = toBrazeEventTypeForUpdate(subscription, type);

  const product = await mapSubscriptionToProduct(
    subscription,
    BrazeStore.STRIPE_GROWTHDAYINC
  );

  if (eventType) {
    customEvents.push(
      createCustomEvent(
        userProfile,
        eventType,
        product,
        subscription.metadata,
        BrazeStore.STRIPE_GROWTHDAYINC,
        timestamp
      )
    );
  }

  // Calculate membership status from subscription
  const membershipStatus = isVideoOrAudioProduct(product)
    ? undefined
    : determineSubscriptionStatus(subscription);

  return {
    customEvents,
    membershipStatus,
    purchaseEvents,
    userProfile
  };
}

async function postToBraze(processingResult: ProcessingResult) {
  const userProfile = processingResult.userProfile;

  // Get active entitlements from RevenueCat
  const activeEntitlements = await getActiveEntitlements(userProfile.uuid);

  // Build Braze user attributes
  const brazeAttributes: BrazeUserAttributes = createBrazeAttributes(
    userProfile,
    activeEntitlements,
    processingResult.membershipStatus || undefined
  );

  // Send events to Braze
  await postBrazeUserTrack({
    attributes: [brazeAttributes],
    events: processingResult.customEvents,
    purchases: processingResult.purchaseEvents
  });
}
