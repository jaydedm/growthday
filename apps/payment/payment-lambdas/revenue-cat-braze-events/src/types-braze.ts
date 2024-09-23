/**
 * Braze payload for `/user/track`.
 */
export interface BrazeTrackRequest {
  attributes?: any[];
  events?: any[];
  purchases?: BrazePurchase[];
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
  external_id?: string;
  user_alias?: UserAlias;
  braze_id?: string;
  email?: string;
  app_id?: string;
  product_id?: string;
  currency?: string;
  price?: number;
  quantity?: number;
  time: string;
  properties?: BrazeProperties;
}

export interface UserAlias {
  alias_name: string;
  alias_label: string;
}

export interface BrazeProperties {
  [key: string]: any;
}
