import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/api';

export type PaymentMethod = Schema['PaymentMethod']['type'];

export type StripeTransactionsResponse =
  Schema['StripeTransactionsResponse']['type'];

export type StripeTransaction = Schema['StripeTransaction']['type'];

export type StripeSubscription = Schema['StripeSubscription']['type'];

export const productSelectionSet = [
  'id',
  'title',
  'frequency',
  'stripePriceId',
  'subscriptionGroup'
] as const;

export type Product = SelectionSet<
  Schema['Product']['type'],
  typeof productSelectionSet
>;

export type PurchaseResult = Schema['PurchaseResult']['type'];

export type SubscriberInfo = Omit<
  Schema['RevenueCatSubscriber']['type'],
  'entitlements' | 'nonSubscriptions' | 'otherPurchases' | 'subscriptions'
> & {
  entitlements: Record<string, RevenueCatEntitlement>;
  nonSubscriptions: Record<string, RevenueCatNonSubscription>;
  otherPurchases: Record<string, any>;
  subscriptions: Record<string, RevenueCatSubscription>;
};

export type RevenueCatEntitlement = {
  expires_date: string | null;
  grace_period_expires_date: string | null;
  product_identifier: string;
  purchase_date: string;
};

export type RevenueCatNonSubscription = {
  id: string;
  is_sandbox: boolean;
  purchase_date: string;
  store: string;
};

export type RevenueCatSubscription = {
  auto_resume_date: string | null;
  billing_issues_detected_at: string | null;
  expires_date: string | null;
  grace_period_expires_date: string | null;
  is_sandbox: boolean;
  original_purchase_date: string;
  ownership_type: 'PURCHASED' | 'FAMILY_SHARED';
  period_type: 'normal' | 'trial' | 'intro';
  purchase_date: string;
  refunded_at: string | null;
  store: string;
  unsubscribe_detected_at: string | null;
};
