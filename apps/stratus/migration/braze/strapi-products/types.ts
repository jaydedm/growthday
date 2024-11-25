export enum ProductStore {
  STRIPE_MAIN = 'STRIPE_MAIN',
  STRIPE_OLD = 'STRIPE_OLD',
  APP_STORE = 'APP_STORE',
  PLAY_STORE = 'PLAY_STORE',
  BODI = 'BODI',
  KAJABI = 'KAJABI'
}

export enum ProductFrequency {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  ONE_TIME = 'ONE_TIME'
}

export enum SubscriptionGroup {
  MEMBERSHIP_PLANS = 'MEMBERSHIP_PLANS'
}

export interface Product {
  title: string;
  productNamespace: string;
  description: string;
  priceId?: string | null;
  productId?: string | null;
  source: ProductStore;
  frequency: ProductFrequency;
  subscriptionGroup?: SubscriptionGroup | null;
  entitlement: number;
}
