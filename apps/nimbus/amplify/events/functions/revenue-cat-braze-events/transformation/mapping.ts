import {
  RcWebhookEventType,
  RevenueCatEvent,
  RevenueCatProperties
} from '../../../common/types/types-revenue-cat';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore,
  BrazeTrackEvent,
  BrazeUserAttributes
} from '../../../common/types/types-braze';
import { convertToSnakeCaseKey, formatGender, splitName } from '../utils';
import { getRcCustomer } from '../../../common/client/revenuecat-client';
import { getMembershipStatusV2 } from './membership-status-v2';
import {
  fetchProduct,
  NimbusProduct
} from '../../../common/client/nimbus-client';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { validate as isUUID } from 'uuid';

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

const logger = new Logger({
  serviceName: 'RevenueCatToBrazeService',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Allowlist for RevenueCat customer attributes that should propagate to Braze.
 * We don't need all attributes to be synced, for example intents are not
 * needed in Braze.
 */
const ATTRIBUTES_SYNCED_TO_BRAZE = new Set([
  'active_entitlement_ids',
  'display_name',
  'email',
  'first_name',
  'gd_membership_status',
  'gender',
  'last_name',
  'phone_number'
]);

/**
 * A set of properties that are not needed for Braze custom event props.
 */
const PROPERTIES_TO_EXCLUDE = [
  'aliases',
  'app_id',
  'entitlement_id',
  'original_app_user_id',
  'subscriber_attributes'
];

/**
 * Maps RevenueCat (RC) webhook event to Braze track event.
 *
 * Note: RC TRANSFER events maps to 2 (or multiple) Braze events, because
 * customer attributes must be updated for both sending and receiving user.
 * Due to this fact, the function returns a list of Braze events.
 */
export async function mapToBrazeTrackEvent(
  event: RevenueCatEvent
): Promise<BrazeTrackEvent[]> {
  const props = event.properties;
  const brazeEventName = toBrazeEventName(event);

  // TRANSFER events must update customer attributes for both:
  // source and receiver users (`transfer_from`, `transfer_to`)
  if (event.event === RcWebhookEventType.TRANSFER) {
    return mapToTransferEvents(event, brazeEventName);
  }

  if (!props.productId) {
    throw new Error('Product ID is missing');
  }

  if (!props.store) {
    throw new Error('Store is missing');
  }

  // Stripe or BODi promotion grant (from RC webhook) is skipped for purchase
  // These events should be sent to Braze explicitly by Stripe or BODi lambdas
  if (props.store === 'PROMOTIONAL') {
    logger.info('PROMOTIONAL, not sending custom and purchase events', {
      priceId: props.priceId,
      productId: props.productId,
      userId: props.appUserId
    });

    return [
      {
        attributes: await mapToBrazeAttribute(event.properties, brazeEventName),
        event: null,
        purchase: null
      }
    ];
  }

  // We don't define products with store `PROMOTIONAL` in Strapi
  const product = await fetchProduct(
    props.store,
    props.productId,
    props.priceId
  );

  const attributes = await mapToBrazeAttribute(
    event.properties,
    brazeEventName
  );

  return [
    {
      attributes,
      event: mapToBrazeCustomEvent(
        event,
        brazeEventName,
        attributes.email,
        product
      ),
      purchase: mapToBrazePurchase(
        event,
        brazeEventName,
        attributes.email,
        product
      )
    }
  ];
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
    case RcWebhookEventType.TRANSFER:
      return BrazeEventName.PRODUCT_CHANGE;
    default:
      return eventType?.toLowerCase();
  }
}

async function mapToTransferEvents(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string
): Promise<BrazeTrackEvent[]> {
  const props = event.properties;

  const userUuids: string[] = [
    props.transferredFrom?.filter((it) => isUUID(it)),
    props.transferredTo?.filter((it) => isUUID(it))
  ]
    .flat()
    .filter((it) => !!it) as string[];

  const attributes: BrazeUserAttributes[] = await Promise.all(
    userUuids
      .filter((it) => it)
      .map(async (userUuid) => {
        return await mapToBrazeAttribute(
          {
            aliases: props.aliases,
            appId: props.appId,
            appUserId: userUuid,
            id: props.id
          },
          eventName
        );
      })
  );

  return attributes.map((it) => ({
    attributes: it,
    event: null,
    purchase: null
  }));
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
 * @param {RevenueCatProperties} props - RevenueCat input event properties
 * @param {BrazeEventName | string} eventName - mapped Braze event type
 * @return {BrazeUserAttributes} Braze user attributes derived from the event
 */
export async function mapToBrazeAttribute(
  props: RevenueCatProperties,
  eventName: BrazeEventName | string
): Promise<BrazeUserAttributes> {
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
        const attrName = convertToSnakeCaseKey(key);
        if (ATTRIBUTES_SYNCED_TO_BRAZE.has(attrName)) {
          attributes[attrName] = value;
        }
        break;
    }
  }

  const customer = await getRcCustomer(props.appUserId);

  // If `gd_membership_status` is not set explicitly in input event
  if (!attributes['gd_membership_status']) {
    // Not setting `gd_membership_status` for PROMOTIONAL grants other than EXPIRATION
    //
    // BODi
    // We won't receive EXPIRATION event from BODi. This is triggered only from
    // RevenueCat, and therefore we need to forward the status to Braze.
    //
    // STRIPE
    // Customers from Stripe should be set explicitly by lambda integration, but
    // forwarding EXPIRY on RC event should result in the same state. We cannot
    // differentiate between Stripe and BODi grants.

    // EVERGREEN (manually granted)
    //TODO:
    // At the moment, they won't be synced. We haven't agreed on a solution for this.
    const isPromotionalAndNotExpiration =
      props.store === 'PROMOTIONAL' && eventName !== BrazeEventName.EXPIRATION;

    if (!isPromotionalAndNotExpiration) {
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
 * @param {string|undefined} email - from RevenueCat customer attributes
 * @param {NimbusProduct} product - The product fetched from nimbus
 * @return {BrazePurchase | null} Braze purchase object, or `null` if not a purchase event
 */
export function mapToBrazePurchase(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string,
  email: string | undefined,
  product: NimbusProduct
): BrazePurchase | null {
  if (!PURCHASE_EVENTS.includes(eventName)) {
    return null;
  }

  const props = event.properties;

  return {
    external_id: props.appUserId,
    email,
    product_id: product.productNamespace,
    currency: props.currency || 'USD',
    price: props.priceInPurchasedCurrency || 0,
    quantity: props.quantity || 1,
    // date in ISO 8601 format
    time: props.purchasedAtMs
      ? new Date(props.purchasedAtMs).toISOString()
      : event.timestamp,
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      original_transaction_id: props.originalTransactionId,
      offer_code: props.offerCode,
      period_type: props.periodType,
      presented_offering_id: props.presentedOfferingId,
      price_in_purchased_currency: props.priceInPurchasedCurrency,
      renewal_number: props.renewalNumber,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: props.store as BrazeStore,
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
 * @param {BrazeEventName | string} eventName - mapped Braze event type
 * @param {string|undefined} email - from RevenueCat customer attributes
 * @param {NimbusProduct} product - product fetched from nimbus
 * @return {BrazePurchase | null} Braze purchase object, or `null` if not a purchase event
 */
export function mapToBrazeCustomEvent(
  event: RevenueCatEvent,
  eventName: BrazeEventName | string,
  email: string | undefined,
  product: NimbusProduct
): BrazeCustomEvent {
  const props = event.properties;

  const brazeProps: { [key: string]: any } = {};

  for (const key in props) {
    const keyInSnakeCase = convertToSnakeCaseKey(key);
    if (!PROPERTIES_TO_EXCLUDE.includes(keyInSnakeCase)) {
      // @ts-ignore
      brazeProps[keyInSnakeCase] = props[key];
    }
  }

  return {
    external_id: props.appUserId,
    name: eventName,
    email,
    // date in ISO 8601 format
    time: event.originalTimestamp,
    properties: {
      ...brazeProps,
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      product_id: product.productNamespace,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: product.store as BrazeStore,
      // override RC webhook event type to mapped Braze event type
      type: eventName
    }
  };
}
