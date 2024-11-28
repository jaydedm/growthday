import {
  RcWebhookEventType,
  RevenueCatEvent
} from '../../../common/types/types-revenue-cat';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeTrackEvent,
  BrazeUserAttributes
} from '../../../common/types/types-braze';
import { convertToSnakeCaseKey, formatGender, splitName } from '../utils';
import { getRcCustomer } from '../../../common/client/revenuecat-client';
import { getMembershipStatusV2 } from './membership-status-v2';

/**
 * A set of event types that represent a purchase in Braze.
 * These event types are after conversion from RC input webhook events.
 */
const PURCHASE_EVENTS: (BrazeEventName | string)[] = [
  BrazeEventName.INITIAL_PURCHASE,
  BrazeEventName.TRIAL_CONVERTED,
  BrazeEventName.RENEWAL,
  BrazeEventName.NON_SUBSCRIPTION_PURCHASE
];

/**
 * A set of properties that are not needed for Braze custom event props.
 */
const PROPERTIES_TO_EXCLUDE = [
  'aliases',
  'app_user_id',
  'entitlement_id',
  'original_app_user_id',
  'subscriber_attributes'
];

export async function mapToBrazeTrackEvent(
  event: RevenueCatEvent
): Promise<BrazeTrackEvent> {
  const brazeEventName = toBrazeEventName(event);
  return {
    attributes: await mapToBrazeAttribute(event, brazeEventName),
    event: mapToBrazeCustomEvent(event, brazeEventName),
    purchase: mapToBrazePurchase(event, brazeEventName)
  };
}

/**
 * Maps RevenueCat event type to Braze event name.
 */
export function toBrazeEventName(
  event: RevenueCatEvent
): BrazeEventName | string {
  const eventType = event.event;
  const periodType = event.properties?.periodType;
  const store = event.properties?.store;

  switch (eventType) {
    case RcWebhookEventType.INITIAL_PURCHASE:
      return periodType === 'TRIAL'
        ? BrazeEventName.TRIAL_STARTED
        : BrazeEventName.INITIAL_PURCHASE;
    // So far we don't have any RENEWAL for period TRIAL
    case RcWebhookEventType.RENEWAL:
      return event.properties?.isTrialConversion
        ? BrazeEventName.TRIAL_CONVERTED
        : BrazeEventName.RENEWAL;
    case RcWebhookEventType.CANCELLATION:
      return periodType === 'TRIAL'
        ? BrazeEventName.TRIAL_CANCELLED
        : BrazeEventName.CANCELLATION;
    // Naming is different, but given the docs should be the same event
    // RC docs: A customer has made a purchase that will not auto-renew
    case RcWebhookEventType.NON_RENEWING_PURCHASE:
      return store === 'PROMOTIONAL'
        ? BrazeEventName.PROMO_GRANTED
        : BrazeEventName.NON_SUBSCRIPTION_PURCHASE;
    default:
      return eventType?.toLowerCase();
  }
}

/**
 * Maps a RevenueCat event to Braze user attributes.
 *
 * Braze a set of default user attributes, like `email`, `first_name`, `last_name`.
 * RevenueCat names these attributes differently, therefore we need to make a conversion.
 *
 * For the full list of default user attributes (user profile fields) refer to
 * @see {@link https://www.braze.com/docs/api/objects_filters/user_attributes_object#braze-user-profile-fields}
 *
 * @param {RevenueCatEvent} event - RevenueCat input event
 * @param {BrazeEventName | string} eventName - mapped Braze event type
 * @return {BrazeUserAttributes} Braze user attributes derived from the event
 */
export async function mapToBrazeAttribute(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string
): Promise<BrazeUserAttributes> {
  const props = event.properties;

  const attributes: { [key: string]: any } = {};

  for (const key in props.subscriberAttributes) {
    const value = props.subscriberAttributes[key]?.value;
    // key is normalized first as we don't know what may come on input
    const keySnakeCase = convertToSnakeCaseKey(key);

    switch (keySnakeCase) {
      case 'display_name':
        const name = splitName(value);
        if (name) {
          attributes['first_name'] = name.firstName;
          attributes['last_name'] = name.lastName;
        }
        break;
      case 'email':
        attributes['email'] = value;
        break;
      //Phone should be in E.164 format (the request won't fail if it is invalid)
      case 'phone_number':
        attributes['phone'] = value;
        break;
      case 'gender':
        attributes['gender'] = formatGender(value);
        break;
      default:
        attributes[convertToSnakeCaseKey(key)] = value;
        break;
    }
  }

  const customer = await getRcCustomer(props.appUserId);

  // If `gd_membership_status` is not set explicitly in input event
  if (!attributes['gd_membership_status']) {
    // Not setting `gd_membership_status` for PROMOTIONAL grants
    // For Stripe customers should be set explicitly by `stratus` integration
    // This might be problematic for evergreen grants
    if (event.properties.store !== 'PROMOTIONAL') {
      const membershipStatus = getMembershipStatusV2(customer.subscriptions);
      if (membershipStatus) {
        attributes['gd_membership_status'] = membershipStatus;
      }
    }
  }

  return {
    external_id: props.appUserId,
    active_entitlement_ids: customer.activeEntitlementIds,
    ...attributes
  };
}

/**
 * Maps a RevenueCat event to a Braze purchase object.
 *
 * @param {RevenueCatEvent} event - RevenueCat input event
 * @param {BrazeEventName | string} eventName - mapped Braze event type
 *
 * @return {BrazePurchase | null} Braze purchase object, or `null` if not a purchase event
 */
export function mapToBrazePurchase(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string
): BrazePurchase | null {
  if (!PURCHASE_EVENTS.includes(eventName)) {
    return null;
  }

  const props = event.properties;

  // Stripe promotion grant (from RC webhook) is skipped for purchase
  // Only `NON_SUBSCRIPTION_PURCHASE` purchase event can be triggered for store `PROMOTIONAL`
  if (props.store === 'PROMOTIONAL') {
    return null;
  }

  return {
    external_id: props.appUserId,
    product_id: props.productId || null,
    currency: props.currency || 'USD',
    price: props.priceInPurchasedCurrency || 0,
    quantity: props.quantity || 1,
    // date in ISO 8601 format
    //TODO: purchased might be completely different to timestamp
    time: props.purchasedAtMs
      ? new Date(props.purchasedAtMs).toISOString()
      : event.timestamp,
    properties: {
      original_transaction_id: props.originalTransactionId,
      offer_code: props.offerCode,
      period_type: props.periodType,
      presented_offering_id: props.presentedOfferingId,
      price_in_purchased_currency: props.priceInPurchasedCurrency,
      renewal_number: props.renewalNumber,
      store: props.store,
      transaction_id: props.transactionId,
      tax_percentage: props.taxPercentage,
      type: eventName
    }
  };
}

/**
 * Maps a RevenueCat event to a Braze custom event.
 *
 * @param {RevenueCatEvent} event - RevenueCat input event
 * @param {BrazeEventName|string} eventName - mapped Braze event type
 * @return {BrazeCustomEvent} - Braze custom derived from input event
 */
export function mapToBrazeCustomEvent(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string
): BrazeCustomEvent {
  const props = event.properties;

  const brazeProps: { [key: string]: any } = {};

  for (const key in props) {
    const keyInSnakeCase = convertToSnakeCaseKey(key);
    if (!PROPERTIES_TO_EXCLUDE.includes(keyInSnakeCase)) {
      brazeProps[keyInSnakeCase] = props[key];
    }
  }

  // override RC webhook event type to mapped Braze event type
  brazeProps['type'] = eventName;

  return {
    external_id: props.appUserId,
    name: eventName,
    // date in ISO 8601 format
    time: event.originalTimestamp,
    properties: brazeProps
  };
}
