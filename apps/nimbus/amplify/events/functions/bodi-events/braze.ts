import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeUserAttributes
} from '../../common/types/types-braze';
import { NimbusProduct } from '../../common/client/nimbus-client';
import { BodiProduct } from './product-prices';
import { MembershipStatus } from '../../common/types/types-revenue-cat';

/**
 * Build Braze purchase event for BODi integration.
 */
export function createPurchaseEvent(
  userUuid: string,
  email: string | undefined,
  eventType: BrazeEventName,
  product: NimbusProduct,
  bodiProduct: BodiProduct,
  timestamp: Date
): BrazePurchase {
  return {
    external_id: userUuid,
    email,
    product_id: product.productNamespace,
    currency: bodiProduct.currency,
    price: bodiProduct.price,
    quantity: 1,
    time: timestamp.toISOString(),
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      period_type: 'NORMAL',
      price_in_purchased_currency: bodiProduct.price,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: product.store,
      type: eventType
    }
  };
}

/**
 * Build Braze custom event for BODi integration.
 */
export function createCustomEvent(
  userUuid: string,
  email: string | undefined,
  eventType: BrazeEventName,
  product: NimbusProduct,
  bodiProduct: BodiProduct,
  timestamp: Date
): BrazeCustomEvent {
  return {
    external_id: userUuid,
    email,
    name: eventType,
    time: timestamp.toISOString(),
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      currency: bodiProduct.currency,
      environment: 'PRODUCTION',
      event_timestamp_ms: timestamp.getTime(),
      price: bodiProduct.price,
      product_id: product.productNamespace,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: product.store,
      type: eventType
    }
  };
}

export function createBrazeAttributes(
  userUuid: string,
  email: string | undefined,
  membershipStatus: MembershipStatus
): BrazeUserAttributes {
  return {
    external_id: userUuid,
    gd_membership_status: membershipStatus,
    ...(email ? { email } : {})
  };
}
