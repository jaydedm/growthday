import type { Schema } from '@/schema';

export type PaymentMethod = Schema['PaymentMethod']['type'];
export type StripeTransactionsResponse =
  Schema['StripeTransactionsResponse']['type'];
export type StripeTransaction = Schema['StripeTransaction']['type'];
export type SubscriberInfo = Schema['RevenueCatSubscriber']['type'];
