/**
 * Braze payload for `/user/track`.
 */
export interface BrazeTrackRequest {
  attributes?: BrazeUserAttributes[];
  events?: BrazeCustomEvent[];
  purchases?: BrazePurchase[];
}

export interface BrazeTrackEvent {
  attributes: BrazeUserAttributes | null;
  event: BrazeCustomEvent | null;
  purchase: BrazePurchase | null;
}

/**
 * An enum representing both purchase and custom event types sent to Braze.
 * This set of events is defined by RevenueCat's third-party integration with Braze
 * plus our custom type `promo_granted`.
 *
 *
 * @see {@link https://www.revenuecat.com/docs/integrations/third-party-integrations/braze#events}
 */
// noinspection JSUnusedGlobalSymbols
export enum BrazeEventName {
  INITIAL_PURCHASE = 'initial_purchase',
  TRIAL_STARTED = 'trial_started',
  TRIAL_CONVERTED = 'trial_converted',
  TRIAL_CANCELLED = 'trial_cancelled',
  RENEWAL = 'renewal',
  CANCELLATION = 'cancellation',
  UNCANCELLATION = 'uncancellation',
  NON_SUBSCRIPTION_PURCHASE = 'non_subscription_purchase',
  SUBSCRIPTION_PAUSED = 'subscription_paused',
  EXPIRATION = 'expiration',
  BILLING_ISSUE = 'billing_issue',
  PRODUCT_CHANGE = 'product_change',
  // Stripe or RC manual promo grant
  PROMO_GRANTED = 'promo_granted'
}

export enum BrazeStore {
  STRIPE_GROWTHDAYINC = 'STRIPE_GROWTHDAYINC',
  STRIPE_GROWTHDAY = 'STRIPE_GROWTHDAY',
  STRIPE_INFLUENCERPRO = 'STRIPE_INFLUENCERPRO',
  STRIPE_INFLUENCERPROCIRCLE = 'STRIPE_INFLUENCERPROCIRCLE',
  APP_STORE = 'APP_STORE',
  PLAY_STORE = 'PLAY_STORE',
  BODI = 'BODI',
  KAJABI = 'KAJABI'
}

/**
 * Braze purchase object.
 *
 * We're not using all fields. For example, we're not explicitly setting `app _id` to one of the
 * iOS / Android / WEB as this is a BE integration.
 *
 * Users are linked by `external_id`, which is GD user ID.
 *
 * @see {@link https://www.braze.com/docs/api/objects_filters/purchase_object}
 */
export interface BrazeUserAttributes {
  external_id: string;
  email?: string;
  phone?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  country?: string | null;
  active_entitlement_ids?: string[] | null;
  gd_membership_status?: string | null;
  _update_existing_only?: boolean;
  stripe_customer_id?: string;
}

/**
 * Braze custom event object.
 *
 * @see {@link https://www.braze.com/docs/api/objects_filters/event_object}
 */
export interface BrazeCustomEvent {
  name: BrazeEventName | string;
  external_id?: string;
  app_id?: string;
  time: string;
  properties?: BrazeCustomEventProperties;
}

/**
 * Braze purchase object.
 *
 * We're not using all fields. For example, we're not explicitly setting `app _id` to one of the
 * iOS / Android / WEB as this is a BE integration.
 *
 * Users are linked by `external_id`, which is GD user ID.
 *
 * @see {@link https://www.braze.com/docs/api/objects_filters/purchase_object}
 */
export interface BrazePurchase {
  external_id: string;
  user_alias?: UserAlias;
  braze_id?: string;
  email?: string;
  app_id?: string | undefined;
  product_id: string | null;
  currency: string | undefined;
  price: number | undefined;
  quantity: number | undefined;
  time: string;
  properties?: BrazePurchaseEventProperties;
}

export interface UserAlias {
  alias_name: string;
  alias_label: string;
}

export interface BrazeProperties {
  billing_interval: string;
  business_unit: string;
  category: string;
  product_id?: string;
  source_price_id: string;
  source_product_id: string;
  store: BrazeStore;

  [key: string]: any;
}

export interface BrazeCustomEventProperties extends BrazeProperties {
  product_id?: string;
}

export interface BrazePurchaseEventProperties extends BrazeProperties {
  period_type?: string | undefined;
  price_in_purchased_currency?: number;
  transaction_id?: string;
}
