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
  determineStripeEventType,
  getMetadata,
  mapInvoiceToProduct,
  mapSubscriptionToProduct
} from '../../common/utils/stripe';
import { stripeClient } from '../../common/client/stripe-client';

export async function processStripeWebhook(webhookEvent: any): Promise<void> {
  const props = webhookEvent.detail.properties;
  const type = props.type;
  const object = props.data.object;
  const timestamp = new Date(props.created * 1000);

  // Get customer ID based on event type
  const customerId = object.customer;
  if (!customerId) {
    throw new Error('No customer ID in webhook event');
  }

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
        ? await stripeClient.subscriptions.retrieve(
            invoice.subscription as string
          )
        : null;

      const giftReceiverEmail = getMetadata(
        subscription,
        'gift_subscription_receiver_email'
      );

      if (giftReceiverEmail) {
        userProfile =
          await fetchUserProfileFromCognitoByEmail(giftReceiverEmail);
        if (!userProfile) {
          throw new Error(`User profile not found for customer: ${customerId}`);
        }
        customUUid = userProfile.uuid;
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

      const metadata =
        isManualInvoice && subscription
          ? subscription.metadata
          : invoice.metadata;

      if (eventType) {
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
              metadata,
              BrazeStore.STRIPE_GROWTHDAYINC,
              timestamp
            )
          );
        }
        customEvents.push(
          createCustomEvent(
            userProfile.uuid,
            userProfile.email,
            eventType,
            product,
            metadata,
            BrazeStore.STRIPE_GROWTHDAYINC,
            timestamp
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

      const product = await mapSubscriptionToProduct(
        subscription,
        BrazeStore.STRIPE_GROWTHDAYINC
      );

      if (eventType) {
        customEvents.push(
          createCustomEvent(
            userProfile.uuid,
            userProfile.email,
            eventType,
            product,
            subscription.metadata,
            BrazeStore.STRIPE_GROWTHDAYINC,
            timestamp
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
