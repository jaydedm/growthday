export enum ProductStore {
  STRIPE_GROWTHDAYINC = 'STRIPE_GROWTHDAYINC', // this one is "main"
  STRIPE_GROWTHDAY = 'STRIPE_GROWTHDAY',
  STRIPE_INFLUENCERPRO = 'STRIPE_INFLUENCERPRO',
  STRIPE_INFLUENCERPROCIRCLE = 'STRIPE_INFLUENCERPROCIRCLE',
  APP_STORE = 'APP_STORE',
  PLAY_STORE = 'PLAY_STORE',
  BODI = 'BODI',
  KAJABI = 'KAJABI'
}

export enum BillingInterval {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  ONE_TIME = 'ONE_TIME'
}

export enum SubscriptionGroup {
  MEMBERSHIP_PLANS = 'MEMBERSHIP_PLANS',
  NONE = 'NONE'
}

export interface Entitlement {
  id?: number;
  identifier: string;
  revenueCatEntitlementId: string;
  description: string;
}

export interface ProductNamespace {
  id?: number;
  name: string;
}

export interface Product {
  name: string;
  productNamespace: number;
  description: string;
  store: ProductStore;
  productCategory: string;
  businessUnit: string;
  billingInterval: BillingInterval;
  priceId?: string | null;
  productId?: string | null;
  subscriptionGroup: SubscriptionGroup;
  entitlements: number[];
}
