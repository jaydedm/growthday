import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeUserAttributes
} from '../../common/types/types-braze';
import { NimbusProduct } from '../../common/client/nimbus-client';
import { PartnerSyncEvent } from '../../common/types/types-partner';
import { BodiProduct } from './product-prices';

/**
 * Build Braze purchase event for BODi integration.
 */
export function createPurchaseEvent(
  uuid: string,
  eventType: BrazeEventName,
  product: NimbusProduct,
  bodiProduct: BodiProduct,
  timestamp: Date
): BrazePurchase {
  return {
    external_id: uuid,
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
  uuid: string,
  email: string | undefined,
  eventType: BrazeEventName,
  product: NimbusProduct,
  bodiProduct: BodiProduct,
  timestamp: Date
): BrazeCustomEvent {
  return {
    external_id: uuid,
    name: eventType,
    email,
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
  event: PartnerSyncEvent
): BrazeUserAttributes {
  const userProfile = event.userProfile;
  return {
    external_id: event.userUuid,
    email: userProfile.email,
    first_name: userProfile.firstName,
    last_name: userProfile.lastName,
    phone: userProfile.phoneNumber,
    user_alias: {
      alias_name: userProfile.email,
      alias_label: 'email'
    }
  };
}
