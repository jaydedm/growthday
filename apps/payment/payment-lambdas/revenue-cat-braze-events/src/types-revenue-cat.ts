/**
 * An enum representing a set of events tracked by Braze.
 *
 * @see {@link https://www.revenuecat.com/docs/integrations/third-party-integrations/braze}
 */
// noinspection JSUnusedGlobalSymbols
export enum RevenueCatEventType {
  INITIAL_PURCHASE = 'INITIAL_PURCHASE',
  TRIAL_STARTED = 'TRIAL_STARTED',
  TRIAL_CONVERTED = 'TRIAL_CONVERTED',
  TRIAL_CANCELLED = 'TRIAL_CANCELLED',
  RENEWAL = 'RENEWAL',
  CANCELLATION = 'CANCELLATION',
  UNCANCELLATION = 'UNCANCELLATION',
  NON_SUBSCRIPTION_PURCHASE = 'NON_SUBSCRIPTION_PURCHASE',
  SUBSCRIPTION_PAUSED = 'SUBSCRIPTION_PAUSED',
  EXPIRATION = 'EXPIRATION',
  BILLING_ISSUE = 'BILLING_ISSUE',
  PRODUCT_CHANGE = 'PRODUCT_CHANGE'
}

export interface RudderStackEvent {
  DetailType: string;
  Detail: string;
  EventBusName: string;
  Source: string;
  Time: string;
}

export interface RevenueCatEvent {
  context?: RevenueCatContext;
  event: RevenueCatEventType | string;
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
  cancelReason?: string,
  commissionPercentage?: null | number;
  countryCode?: string;
  currency?: string;
  entitlementId?: null | string;
  entitlementIds?: null | string;
  environment?: string;
  eventTimestampMs?: number;
  expirationAtMs?: number;
  expirationReason?: string,
  gracePeriodExpirationAt?: string,
  id: string;
  isFamilyShare?: boolean;
  newProductId?: null | string;
  offerCode?: null | string;
  originalAppUserId?: string;
  originalTransactionId?: string;
  periodType?: string;
  presentedOfferingId?: null | string;
  price?: number;
  priceInPurchasedCurrency?: number;
  productId?: string;
  purchasedAtMs?: number;
  renewalNumber?: number;
  store?: string;
  subscriberAttributes?: any;
  takehomePercentage?: number;
  taxPercentage?: null | number;
  transactionId?: string;
  type?: RevenueCatEventType;
}
