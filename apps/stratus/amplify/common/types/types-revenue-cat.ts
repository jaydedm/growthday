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
  TEST = 'TEST'
}

export interface RudderStackEvent {
  'detail-type': string;
  detail: RevenueCatEvent;
  source: string;
  time: string;
}

export interface RevenueCatEvent {
  context?: RevenueCatContext;
  event: RcWebhookEventType | string;
  messageId: string;
  originalTimestamp: string;
  properties: RevenueCatProperties;
  receivedAt: string;
  sentAt: string;
  timestamp: string;
  type: string;
  userId: string;
}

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
  type?: RcWebhookEventType;
}
