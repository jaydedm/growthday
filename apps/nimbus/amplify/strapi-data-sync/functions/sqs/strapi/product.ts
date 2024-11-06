import { IEntitlement } from './entitlement';

/**
 * Model definition for Product
 */
export interface IProduct {
  id: number;
  readableTitle: string;
  title: string;
  source: EnumProductSource;
  frequency?: EnumProductFrequency;
  stripePriceId?: string;
  stripeProductId?: string;
  productSku?: string;
  subscriptionGroup?: EnumProductSubscriptionGroup;
  subscriptionGroupOrder?: number;
  entitlement?: IEntitlement;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumProductSource {
  STRIPE_MAIN = 'STRIPE_MAIN',
  STRIPE_OLD = 'STRIPE_OLD',
  BODI = 'BODI',
  KAJABI = 'KAJABI'
}

export enum EnumProductFrequency {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  ONE_TIME = 'ONE_TIME'
}

export enum EnumProductSubscriptionGroup {
  MEMBERSHIP_PLANS = 'MEMBERSHIP_PLANS'
}
