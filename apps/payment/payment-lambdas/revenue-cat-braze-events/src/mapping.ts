import { RevenueCatEvent, RevenueCatEventType } from './types-revenue-cat';
import { BrazeEvent, BrazeEventType } from './types-braze';

/**
 * Maps `INITIAL_PURCHASE` and `RENEWAL` events.
 */
export function mapToBrazePurchase(event: RevenueCatEvent): BrazeEvent {
  const props = event.properties;
  return {
    type: BrazeEventType.PURCHASE,
    payload: {
      external_id: props.appUserId,
      product_id: props.productId,
      currency: props.currency,
      price: props.price,
      time: event.originalTimestamp
    }
  };
}

/**
 * Maps all Revenue Cat events except `INITIAL_PURCHASE` and `RENEWAL`.
 */
export function mapToBrazeCustomEvent(event: RevenueCatEvent): BrazeEvent {
  const props = event.properties;

  const brazeProps = new Map();
  brazeProps.set('product_id', props.productId);
  brazeProps.set('store', props.store);
  brazeProps.set('revenue', props.price ?? 0);

  event.event === RevenueCatEventType.CANCELLATION &&
    brazeProps.set('cancel_reason', props.cancelReason);

  event.event === RevenueCatEventType.SUBSCRIPTION_PAUSED &&
    props.autoResumeAt &&
    brazeProps.set('auto_resume_at', props.autoResumeAt);

  event.event === RevenueCatEventType.EXPIRATION &&
    brazeProps.set('expiration_reason', props.expirationReason);

  event.event === RevenueCatEventType.BILLING_ISSUE &&
    props.gracePeriodExpirationAt &&
    brazeProps.set('grace_period_expiration_at', props.gracePeriodExpirationAt);

  event.event === RevenueCatEventType.PRODUCT_CHANGE &&
    props.newProductId &&
    brazeProps.set('new_product_id', props.newProductId);

  return {
    type: BrazeEventType.EVENT,
    payload: {
      name: event.event.toLowerCase(),
      app_id: props.appId,
      external_id: props.appUserId,
      time: event.originalTimestamp,
      properties: Object.fromEntries(brazeProps)
    }
  };
}
