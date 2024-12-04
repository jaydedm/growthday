import { IEntitlement } from './entitlement';
import { IProductNamespace } from './product-namespace';

/**
 * Model definition for Product
 */
export interface IProduct {
  id: number;
  name: string;
  description?: string;
  productNamespace?: IProductNamespace;
  store: EnumProductStore;
  billingInterval?: EnumProductBillingInterval;
  businessUnit: EnumProductBusinessUnit;
  productCategory: EnumProductProductCategory;
  priceId?: string;
  productId?: string;
  subscriptionGroup: EnumProductSubscriptionGroup;
  entitlements?: IEntitlement[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumProductStore {
  STRIPE_GROWTHDAYINC = 'STRIPE_GROWTHDAYINC',
  STRIPE_GROWTHDAY = 'STRIPE_GROWTHDAY',
  STRIPE_INFLUENCERPRO = 'STRIPE_INFLUENCERPRO',
  STRIPE_INFLUENCERPROCIRCLE = 'STRIPE_INFLUENCERPROCIRCLE',
  APP_STORE = 'APP_STORE',
  PLAY_STORE = 'PLAY_STORE',
  BODI = 'BODI',
  KAJABI = 'KAJABI'
}

export enum EnumProductBillingInterval {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
  ONE_TIME = 'ONE_TIME'
}

export enum EnumProductBusinessUnit {
  GD = 'GD',
  BODI = 'BODI'
}

export enum EnumProductProductCategory {
  CORE_APP_SUBSCRIPTION = 'CORE_APP_SUBSCRIPTION',
  COURSES = 'COURSES',
  CERTIFICATION = 'CERTIFICATION',
  GROUP_SUBSCRIPTION = 'GROUP_SUBSCRIPTION',
  ENTERPRISE = 'ENTERPRISE',
  MEMBERSHIP = 'MEMBERSHIP',
  EVENTS = 'EVENTS',
  PHYSICAL_PRODUCT = 'PHYSICAL_PRODUCT',
  MEDIA = 'MEDIA',
  COMMISSIONS = 'COMMISSIONS',
  APP_SUBSCRIPTION = 'APP_SUBSCRIPTION',
  OTHER = 'OTHER'
}

export enum EnumProductSubscriptionGroup {
  MEMBERSHIP_PLANS = 'MEMBERSHIP_PLANS',
  NONE = 'NONE'
}
