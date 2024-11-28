import type { Schema } from '@/schema';
import { SelectionSet } from 'aws-amplify/api';

export type PaymentMethod = Schema['PaymentMethod']['type'];

export type StripeTransactionsResponse =
  Schema['StripeTransactionsResponse']['type'];

export type StripeTransaction = Schema['StripeTransaction']['type'];

export type StripeSubscription = Schema['StripeSubscription']['type'];
export type StripeOneTimePurchase = Schema['StripeOneTimePurchase']['type'];

export const productSelectionSet = [
  'id',
  'title',
  'frequency',
  'stripePriceId',
  'subscriptionGroup',
  'subscriptionGroupOrder'
] as const;

export type Product = SelectionSet<
  Schema['Product']['type'],
  typeof productSelectionSet
>;

export type PurchaseResult = Schema['PurchaseResult']['type'];
