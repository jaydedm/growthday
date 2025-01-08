import { Stripe } from 'stripe';
import {
  createBrazeAttributes,
  createCustomEvent,
  createPurchaseEvent,
  determineSubscriptionStatus
} from './braze';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore,
  BrazeUserAttributes
} from '../../common/types/types-braze';
import { MembershipStatus } from '../../common/types/types-revenue-cat';
import { logger } from './handler';
import { getSSMParameter } from '../../common/utils/ssm-utils';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { getActiveEntitlements } from '../../common/client/revenuecat-client';
import { fetchProduct, NimbusProduct } from '../../common/client/nimbus-client';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { isVideoOrAudioProduct } from '../../common/entitlements';
import { getUserProfileFromApiService } from '../../common/client/api-service-client';
import { UserProfile } from '../../common/types/types-cognito';
import { fetchUserProfileFromCognitoByEmail } from '../../common/client/cognito-client';

const stripe = new Stripe(
  await getSSMParameter('/config/growthday_prod/revenuecat.stripe.key')
);

export async function processStripeWebhook(webhookEvent: any): Promise<void> {
  const type = webhookEvent.detail.properties.type;
  const object = webhookEvent.detail.properties.data.object;

  // Get customer ID based on event type
  const customerId = object.customer;
  if (!customerId) {
    throw new Error('No customer ID in webhook event');
  }

  // Get user profile first
  // If not found fetch from 3.0 Cognito
  const stripeCustomer = (await stripe.customers.retrieve(
    customerId
  )) as Stripe.Customer;

  if (!stripeCustomer?.email) {
    throw new Error('Stripe Customer Email not found');
  }

  let userProfile: UserProfile | null = await fetchUserProfileFromCognitoByEmail(
    stripeCustomer.email
  );
  if (!userProfile) {
    //Fetch from 2.0 API first
    userProfile = await getUserProfileFromApiService(customerId);
  }

  if (!userProfile) {
    throw new Error(`User profile not found for customer: ${customerId}`);
  }

  let customUUid = userProfile.uuid;
  let purchaseEvents: BrazePurchase[] = [];
  let customEvents: BrazeCustomEvent[] = [];
  let membershipStatus: MembershipStatus | null = null;
  let activeEntitlements: string[] = [];

  // Handle different webhook types
  switch (type) {
    case 'invoice.paid': {
      const invoice = object as Stripe.Invoice;
      const subscription = invoice.subscription
        ? await stripe.subscriptions.retrieve(invoice.subscription as string)
        : null;

      const giftReceiverEmail = getMetadata(
        subscription,
        'gift_subscription_receiver_email'
      );

      if (giftReceiverEmail) {
        userProfile = await fetchUserProfileFromCognitoByEmail(giftReceiverEmail);
        if (!userProfile) {
          throw new Error(`User profile not found for customer: ${customerId}`);
        }
        customUUid = userProfile.uuid;
      }

      const isManualInvoice = !invoice.subscription;

      const product = await mapInvoiceToProduct(invoice);

      const entitlement = product.entitlements[0].identifier;
      if (!entitlement) {
        throw new Error(`Product ${product.productId} is missing entitlement`);
      }

      // Grant entitlement in RevenueCat
      await grantEntitlement(
        customUUid,
        entitlement,
        isManualInvoice
          ? 'lifetime'
          : {
              endTime: invoice.lines.data[0].period.end * 1000
            }
      );

      await updateCustomerAttributes(userProfile);

      // Generate purchase event
      const eventType = isManualInvoice
        ? BrazeEventName.NON_SUBSCRIPTION_PURCHASE
        : determineStripeEventType(invoice, subscription);

      if (eventType) {
        const campaignId = getMetadata(subscription, 'campaign_id');

        // Purchase event only for:
        // INITIAL_PURCHASE, TRIAL_CONVERTED, NON_SUBSCRIPTION_PURCHASE
        if (!(eventType == BrazeEventName.TRIAL_STARTED && subscription)) {
          purchaseEvents.push(
            createPurchaseEvent(
              userProfile.uuid,
              userProfile.email,
              invoice,
              eventType,
              product,
              campaignId
            )
          );
        }
        customEvents.push(
          createCustomEvent(
            userProfile.uuid,
            userProfile.email,
            eventType,
            product,
            campaignId
          )
        );
      }

      // Get membership status only for subscription-based invoices
      if (!isManualInvoice && subscription) {
        membershipStatus = determineSubscriptionStatus(subscription);
      }

      // Get active entitlements from RevenueCat
      activeEntitlements = await getActiveEntitlements(userProfile.uuid);
      break;
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const subscription = object as Stripe.Subscription;

      // Generate appropriate custom event based on subscription state
      const eventType =
        type === 'customer.subscription.deleted'
          ? BrazeEventName.EXPIRATION
          : subscription.cancel_at_period_end
            ? BrazeEventName.CANCELLATION
            : null;

      const product = await mapSubscriptionToProduct(subscription);

      if (eventType) {
        customEvents.push(
          createCustomEvent(
            userProfile.uuid,
            userProfile.email,
            eventType,
            product,
            getMetadata(subscription, 'campaign_id')
          )
        );
      }

      // Calculate membership status from subscription
      if (!isVideoOrAudioProduct(product)) {
        membershipStatus = determineSubscriptionStatus(subscription);
      }

      // Get active entitlements from RevenueCat
      activeEntitlements = await getActiveEntitlements(userProfile.uuid);
      break;
    }

    default:
      logger.info('Ignoring unhandled webhook type', { type });
      return;
  }

  // Build Braze user attributes
  const brazeAttributes: BrazeUserAttributes = createBrazeAttributes(
    userProfile,
    activeEntitlements,
    membershipStatus || undefined
  );

  // Send events to Braze
  await postBrazeUserTrack({
    attributes: [brazeAttributes],
    events: customEvents,
    purchases: purchaseEvents
  });
}

function determineStripeEventType(
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription | null
): BrazeEventName | null {
  // In case of one time purchases
  if (!subscription) return null;

  const trialEnd = subscription.trial_end; // Trial end timestamp, null if no trial
  const invoicePeriodStart = invoice.period_start; // Start of the invoice period
  const billingReason = invoice.billing_reason; // Reason for the invoice generation
  const createdAt = invoice.created; // Timestamp when the invoice was created

  // Case 1: Trial started
  if (
    billingReason === 'subscription_create' &&
    trialEnd &&
    createdAt <= trialEnd
  ) {
    return BrazeEventName.TRIAL_STARTED;
  }
  // Case 2: First invoice after trial (Subscription Cycle)
  else if (
    billingReason === 'subscription_cycle' &&
    trialEnd &&
    invoicePeriodStart > trialEnd &&
    invoicePeriodStart - trialEnd < 48 * 60 * 60 // 2 days
  ) {
    return BrazeEventName.TRIAL_CONVERTED;
  }
  // Case 3: Initial purchase without trial
  else if (
    billingReason === 'subscription_create' &&
    (!trialEnd || trialEnd === 0)
  ) {
    return BrazeEventName.INITIAL_PURCHASE;
  }
  // Case 4: Renewal invoice
  else if (billingReason === 'subscription_cycle') {
    return BrazeEventName.RENEWAL;
  }

  return null;
}

/**
 * Retrieves `priceId` and `productId` from Invoice line item and fetches
 * the associated product from `nimbus`.
 *
 * @see {@link https://docs.stripe.com/api/invoices/object}
 */
async function mapInvoiceToProduct(
  invoice: Stripe.Invoice
): Promise<NimbusProduct> {
  const lineItem = invoice.lines.data[0];
  const priceId = lineItem?.price?.id;
  const productId = lineItem?.price?.product as string;

  return mapToProduct(priceId, productId);
}

/**
 * Retrieves `priceId` and `productId` from Subscription and fetches
 * the associated product from `nimbus`.
 *
 * @see {@link https://docs.stripe.com/api/subscriptions/object}
 */
async function mapSubscriptionToProduct(
  subscription: Stripe.Subscription
): Promise<NimbusProduct> {
  const item = subscription.items.data[0];
  const priceId = item?.price?.id;
  const productId = (item?.price?.product as string) || '';

  return mapToProduct(priceId, productId);
}

async function mapToProduct(
  priceId: string | null | undefined,
  productId: string | null | undefined
): Promise<NimbusProduct> {
  if (!priceId) {
    throw new Error('Price id is missing on line item');
  }
  if (!productId) {
    throw new Error('Product id is missing on line item');
  }
  return await fetchProduct(BrazeStore.STRIPE_GROWTHDAYINC, productId, priceId);
}

function getMetadata(
  subscription: Stripe.Subscription | null,
  key: string
): string | undefined {
  const metadata = subscription?.metadata;
  return metadata?.[key.toUpperCase()] || metadata?.[key.toLowerCase()];
}
