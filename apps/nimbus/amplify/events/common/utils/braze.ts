import { logger } from '../../functions/stripe-webhook-events/handler';
import { Stripe } from 'stripe';
import { MembershipStatus } from '../types/types-revenue-cat';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore,
  BrazeUserAttributes
} from '../types/types-braze';
import { NimbusProduct } from '../client/nimbus-client';
import { UserProfile } from '../types/types-cognito';

// Example of creating events:
export function createPurchaseEvent(
  uuid: string,
  email: string | undefined,
  invoice: Stripe.Invoice,
  eventType: BrazeEventName,
  product: NimbusProduct,
  campaign_id: string | undefined,
  store: BrazeStore
): BrazePurchase {
  return {
    external_id: uuid,
    email,
    product_id: product.productNamespace,
    currency: invoice.currency.toUpperCase(),
    price: invoice.amount_paid / 100,
    quantity: invoice.lines.data[0].quantity || 1,
    time: new Date(invoice.created * 1000).toISOString(),
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      campaign_id,
      category: product.productCategory,
      period_type: 'NORMAL',
      price_in_purchased_currency: invoice.amount_paid / 100,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: store,
      transaction_id: invoice.id,
      type: eventType,
      product_name: invoice.lines.data[0].plan?.nickname,
      product_interval: invoice.lines.data[0].plan?.interval
    }
  };
}

export function createCustomEvent(
  uuid: string,
  email: string | undefined,
  eventType: BrazeEventName,
  product: NimbusProduct,
  campaign_id: string | undefined,
  store: BrazeStore
): BrazeCustomEvent {
  return {
    external_id: uuid,
    name: eventType.toString().toLowerCase(),
    email,
    time: new Date().toISOString(),
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      campaign_id,
      environment: 'PRODUCTION',
      event_timestamp_ms: Date.now(),
      product_id: product.productNamespace,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: store,
      type: eventType
    }
  };
}

export function createBrazeAttributes(
  userProfile: UserProfile,
  activeEntitlements: string[],
  membershipStatus?: MembershipStatus | undefined | null
): BrazeUserAttributes {
  return {
    external_id: userProfile.uuid,
    email: userProfile.email,
    first_name: userProfile.familyName,
    last_name: userProfile.givenName,
    phone: userProfile.phoneNumber,
    active_entitlement_ids: activeEntitlements,
    ...(membershipStatus && { gd_membership_status: membershipStatus })
  };
}

/**
 * Determines the membership status from a Stripe subscription.
 *
 * @param subscription Stripe subscription object
 * @returns MembershipStatus based on subscription state
 */
export function determineSubscriptionStatus(
  subscription: Stripe.Subscription
): MembershipStatus {
  try {
    // Check if subscription will not renew
    const willNotRenew = subscription.cancel_at_period_end;

    // Get current timestamp for comparison
    const now = Math.floor(Date.now() / 1000);

    switch (subscription.status) {
      case 'active': {
        return willNotRenew
          ? MembershipStatus.CANCELLED
          : MembershipStatus.ACTIVE;
      }

      case 'trialing': {
        // For trial subscriptions, check if cancelled
        return willNotRenew
          ? MembershipStatus.CANCELLED_TRIAL
          : MembershipStatus.TRIAL;
      }

      case 'past_due': {
        // Special handling for past due subscriptions
        if (subscription.trial_end && now < subscription.trial_end) {
          // Still in trial period but payment failed
          return willNotRenew
            ? MembershipStatus.GRACE_PERIOD_TRIAL
            : MembershipStatus.GRACE_PERIOD;
        }
        // Regular past due subscription
        return MembershipStatus.GRACE_PERIOD;
      }

      case 'incomplete':
      case 'incomplete_expired': {
        return MembershipStatus.PAUSED;
      }

      case 'canceled':
      case 'unpaid': {
        return MembershipStatus.EXPIRED;
      }

      default: {
        logger.warn('Unknown subscription status encountered', {
          status: subscription.status,
          subscriptionId: subscription.id
        });
        return MembershipStatus.UNKNOWN;
      }
    }
  } catch (error) {
    logger.error('Error determining subscription status', {
      error,
      subscriptionId: subscription.id
    });
    return MembershipStatus.UNKNOWN;
  }
}
