import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore
} from '../../common/types/types-braze';
import { KajabiPurchase } from './types';
import { NimbusProduct } from '../../common/client/nimbus-client';
import { MembershipStatus } from '../../common/types/types-revenue-cat';

export function createPurchaseEvent(
  uuid: string,
  email: any,
  purchase: KajabiPurchase,
  eventType: BrazeEventName,
  product: NimbusProduct,
  campaignId?: string
): BrazePurchase {
  return {
    external_id: uuid,
    email,
    time: purchase.purchaseDate.toISOString(),
    product_id: product.productNamespace,
    currency: purchase.currency,
    price: purchase.amount / 100,
    quantity: 1,
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      period_type: 'NORMAL',
      price_in_purchased_currency: purchase.amount / 100,
      source_price_id: product.priceId ?? '',
      source_product_id: product.productId,
      store: BrazeStore.KAJABI,
      transaction_id: purchase.transactionId,
      product_name: product.name,
      product_interval: product.billingInterval,
      type: eventType,
      campaign_id: campaignId
    }
  };
}

export function createCustomEvent(
  uuid: string,
  email: any,
  eventType: BrazeEventName,
  product: NimbusProduct,
  campaignId?: string
): BrazeCustomEvent {
  return {
    external_id: uuid,
    name: eventType.toString().toLowerCase(),
    email,
    time: new Date().toISOString(),
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      campaign_id: campaignId ?? '',
      environment: 'PRODUCTION',
      event_timestamp_ms: Date.now(),
      product_id: product.productNamespace,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: BrazeStore.KAJABI,
      type: eventType
    }
  };
}

export function determineKajabiSubscriptionStatus(
  kajabiPurchase: KajabiPurchase
) {
  if (
    kajabiPurchase.recurringInterval &&
    kajabiPurchase.recurringIntervalCount
  ) {
    return MembershipStatus.ACTIVE;
  }
  return null;
}
