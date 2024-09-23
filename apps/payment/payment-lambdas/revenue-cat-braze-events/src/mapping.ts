import { RevenueCatEvent } from './types-revenue-cat';
import { BrazePurchase } from './types-braze';

/**
 * Maps `INITIAL_PURCHASE` and `RENEWAL` events.
 */
export function mapToBrazePurchase(event: RevenueCatEvent): BrazePurchase {
  const props = event.properties;
  return {
    external_id: props.appUserId,
    product_id: props.productId,
    currency: props.currency,
    price: props.price,
    time: event.originalTimestamp
  };
}
