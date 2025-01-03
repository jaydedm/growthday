import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/api';

export type PaymentMethod = Schema['PaymentMethod']['type'];

export type StripeTransactionsResponse =
  Schema['StripeTransactionsResponse']['type'];

export type StripeTransaction = Schema['StripeTransaction']['type'];

export type StripeSubscription = Schema['StripeSubscription']['type'];
export type StripeSubscriptionSchedule =
  Schema['StripeSubscriptionSchedule']['type'];

export const productSelectionSet = [
  'id',
  'name',
  'description',
  'productNamespace',
  'entitlements.identifier',
  'billingInterval',
  'priceId',
  'subscriptionGroup'
] as const;

export type Product = SelectionSet<
  Schema['Product']['type'],
  typeof productSelectionSet
>;

export type PurchaseResult = Schema['PurchaseResult']['type'];
export type StripePrice = Schema['StripePrice']['type'];
export type PaymentIntent = Schema['StripeIntentResponse']['type'];

export type BillingInterval = Schema['Product']['type']['billingInterval'];
export type SubscriptionGroup = Schema['Product']['type']['subscriptionGroup'];
