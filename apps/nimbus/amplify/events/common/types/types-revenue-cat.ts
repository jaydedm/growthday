import { RudderAwsEventBridgeEvent, RudderEvent } from './types-rudder';

/**
 * An enum representing a set of RevenueCat webhook event types.
 *
 * This is a subset of event types provided by Braze third-party integration.
 * Events like `TRIAL_STARTED` or `TRIAL_CONVERTED` are not provided by
 * webhook and must be deduced from a combination of input event type and
 * property field, e.g. `periodType` (`TRIAL` or `NORMAL`) or
 * `is_trial_conversion` property flag.
 *
 * Note: New event types may be added by RevenueCat.
 *
 * @see {@link https://www.revenuecat.com/docs/integrations/webhooks/event-types-and-fields#event-types}
 */
// noinspection JSUnusedGlobalSymbols
export enum RcWebhookEventType {
  INITIAL_PURCHASE = 'INITIAL_PURCHASE',
  RENEWAL = 'RENEWAL',
  CANCELLATION = 'CANCELLATION',
  UNCANCELLATION = 'UNCANCELLATION',
  NON_RENEWING_PURCHASE = 'NON_RENEWING_PURCHASE',
  SUBSCRIPTION_PAUSED = 'SUBSCRIPTION_PAUSED',
  SUBSCRIPTION_EXTENDED = 'SUBSCRIPTION_EXTENDED',
  EXPIRATION = 'EXPIRATION',
  BILLING_ISSUE = 'BILLING_ISSUE',
  PRODUCT_CHANGE = 'PRODUCT_CHANGE',
  TRANSFER = 'TRANSFER',
  TEMPORARY_ENTITLEMENT_GRANT = 'TEMPORARY_ENTITLEMENT_GRANT',

  // Our custom events for fixing users
  SYNC_BADGES = 'SYNC_BADGES',
  TEST = 'TEST'
}

/**
 * An enum representing GD membership (subscription) status.
 *
 * @see {@link https://www.revenuecat.com/docs/integrations/third-party-integrations/braze#subscription-status-attribute}
 */
// noinspection JSUnusedGlobalSymbols
export enum MembershipStatus {
  // active, paid subscription which is set to renew
  ACTIVE = 'active',
  // active, paid subscription through introductory offer
  INTRO = 'intro',
  // paid subscription which is set to expire
  CANCELLED = 'cancelled',
  // paid subscription in grace period
  GRACE_PERIOD = 'grace_period',
  // trial period
  TRIAL = 'trial',
  // cancelled_trial
  CANCELLED_TRIAL = 'cancelled_trial',
  // was in a trial and has entered grace period
  GRACE_PERIOD_TRIAL = 'grace_period_trial',
  // subscription expired
  EXPIRED = 'expired',
  // granted entitlement
  // - Stripe free sharing (7-d trial) or 6 month free access period
  // - evergreen users, etc.
  PROMOTIONAL = 'promotional',
  // expired granted entitlement
  EXPIRED_PROMOTIONAL = 'expired_promotional',
  // paid subscription which has been paused
  PAUSED = 'paused',
  // customer never had a subscription
  NONE = 'none',
  // fallback value
  UNKNOWN = 'unknown'
}

export interface RevenueCatEventBridgeEvent
  extends RudderAwsEventBridgeEvent<
    RevenueCatContext,
    RcWebhookEventType | string,
    RevenueCatProperties
  > {}

export interface RevenueCatEvent
  extends RudderEvent<
    RevenueCatContext,
    RcWebhookEventType | string,
    RevenueCatProperties
  > {}

export interface RevenueCatContext {
  externalId?: RevenueCatExternalId[];
}

export interface RevenueCatExternalId {
  id: string;
  type: string;
}

export interface RevenueCatProperties {
  aliases: string[];
  appId: string;
  appUserId: string;
  autoResumeAt?: string;
  cancelReason?: string;
  commissionPercentage?: null | number;
  countryCode?: string;
  currency?: string;
  entitlementId?: null | string;
  entitlementIds?: null | string[];
  environment?: string;
  eventTimestampMs?: number;
  expirationAtMs?: number;
  expirationReason?: string;
  gracePeriodExpirationAt?: string;
  id: string;
  isFamilyShare?: boolean;
  isTrialConversion?: boolean;
  newProductId?: null | string;
  offerCode?: null | string;
  originalAppUserId?: string;
  originalTransactionId?: string;
  periodType?: string;
  presentedOfferingId?: null | string;
  price?: number;
  priceId?: string | null;
  priceInPurchasedCurrency?: number;
  productId?: string;
  purchasedAtMs?: number;
  quantity?: number;
  renewalNumber?: number;
  store?: string;
  subscriberAttributes?: any;
  takehomePercentage?: number;
  taxPercentage?: null | number;
  transactionId?: string;
  transferredFrom?: string[];
  transferredTo?: string[];
  type?: RcWebhookEventType;
}
