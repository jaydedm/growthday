import axios from 'axios';
import { getEntitlementsWithCache } from '../../common/entitlements';
import { getSubscriptionsWithCache } from './utils/subscription';
import { getMembershipStatusWithCache } from './utils/membership-status';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore,
  BrazeTrackRequest,
  BrazeUserAttributes
} from '@/common/types/types-braze';
import { APPLE_PRODUCTS_MAP, Product } from '../../common/products';
import { AppleConfig, AppleTransaction, AppleUser } from './types';
import { phoneNumInIso } from '../../common/utils';
import { writeLog, writeTransaction } from './logger';

const SEVENTEEN_DAYS_MS = 17 * 24 * 60 * 60 * 1000;

export async function buildBrazeAttributes(
  userMap: AppleUser,
  uuid: string,
  transactions: AppleTransaction[],
  config: any
): Promise<BrazeUserAttributes> {
  const [activeEntitlements, subscriptions] = await Promise.all([
    getEntitlementsWithCache(uuid, config),
    getSubscriptionsWithCache(uuid, config)
  ]);

  const membershipStatus = getMembershipStatusWithCache(uuid, subscriptions);

  const storefront = transactions.find((it) => it.storefront)?.storefront;
  const phn = phoneNumInIso(userMap.phone, storefront);

  return {
    external_id: uuid,
    email: userMap.email,
    first_name: userMap.first_name,
    last_name: userMap.last_name,
    phone: phn.phone,
    country: phn.country,
    active_entitlement_ids: activeEntitlements,
    gd_membership_status: membershipStatus
  };
}

export async function analyzeSubscriptionHistory(
  transactions: AppleTransaction[],
  uuid: string,
  config: AppleConfig
): Promise<{
  purchases: BrazePurchase[];
  events: BrazeCustomEvent[];
}> {
  const sortedTransactions = transactions.sort(
    (a: any, b: any) =>
      new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime()
  );

  const purchaseEvents: BrazePurchase[] = [];
  const customEvents: BrazeCustomEvent[] = [];

  for (const transaction of sortedTransactions) {
    const eventType = determineEventType(transaction, sortedTransactions);
    const eventTime = new Date(transaction.purchaseDate).toISOString();
    const product = APPLE_PRODUCTS_MAP.get(transaction.productId);

    if (eventType === null) {
      throw new Error(`Unknown event type`);
    }

    if (!product) {
      throw new Error(
        `Product not found for product id: ${transaction.productId}`
      );
    }

    if (
      eventType === BrazeEventName.INITIAL_PURCHASE ||
      eventType === BrazeEventName.RENEWAL ||
      eventType === BrazeEventName.TRIAL_CONVERTED ||
      eventType === BrazeEventName.NON_SUBSCRIPTION_PURCHASE
    ) {
      purchaseEvents.push(
        toPurchaseEvent(uuid, eventType, product, transaction, config)
      );
      if (transaction.revocationReason !== undefined) {
        purchaseEvents.push(
          toPurchaseEvent(
            uuid,
            BrazeEventName.CANCELLATION,
            product,
            transaction,
            config
          )
        );
      }
    }

    customEvents.push(
      toCustomEvent(uuid, eventType, product, transaction, config)
    );

    if (transaction.revocationReason !== undefined) {
      customEvents.push(
        toCustomEvent(
          uuid,
          BrazeEventName.CANCELLATION,
          product,
          transaction,
          config
        )
      );
    }

    writeTransaction(
      eventType,
      eventTime,
      product.productNamespace,
      transaction.productId,
      transaction.originalTransactionId
    );
  }

  const summary = {
    uuid,
    purchase: purchaseEvents.length,
    custom: customEvents.length
  };

  writeLog(`BRAZE: ${JSON.stringify(summary)}`);

  return { purchases: purchaseEvents, events: customEvents };
}

export function determineEventType(
  transaction: any,
  allTransactions: any
): BrazeEventName | null {
  const { offerType, transactionReason, productId, purchaseDate, type } =
    transaction;

  if (type === 'Non-Renewing Subscription') {
    return BrazeEventName.NON_SUBSCRIPTION_PURCHASE;
  }

  // Trial Started
  if (transactionReason === 'PURCHASE' && offerType === 1) {
    return BrazeEventName.TRIAL_STARTED;
  }

  // Check for Trial Conversion or Renewal
  if (transactionReason === 'RENEWAL') {
    const purchaseTimestamp = new Date(purchaseDate).getTime();

    // Look for a trial start in the past 17 days
    const recentTrialStart = allTransactions.find(
      (t) =>
        t.transactionReason === 'PURCHASE' &&
        t.offerType === 1 &&
        t.productId === productId &&
        purchaseTimestamp - new Date(t.purchaseDate).getTime() <=
          SEVENTEEN_DAYS_MS
    );

    return recentTrialStart
      ? BrazeEventName.TRIAL_CONVERTED
      : BrazeEventName.RENEWAL;
  }

  // Initial Purchase
  if (
    transactionReason === 'PURCHASE' &&
    (offerType === 0 || offerType === undefined)
  ) {
    return BrazeEventName.INITIAL_PURCHASE;
  }

  return null;
}

function toPurchaseEvent(
  uuid: string,
  eventType: BrazeEventName,
  product: Product,
  transaction: AppleTransaction,
  config: AppleConfig
): BrazePurchase {
  const price = toPriceInOriginalCurrency(eventType, transaction);
  const transactionDateIso = toDateInIso(eventType, transaction);

  return {
    external_id: uuid,
    app_id: config.BRAZE_APPLE_APP_ID,
    product_id: product.productNamespace,
    currency: transaction.currency || 'USD',
    price: price,
    quantity: 1,
    time: transactionDateIso,
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      original_transaction_id: transaction.originalTransactionId,
      period_type: transaction.offerType === 1 ? 'TRIAL' : 'NORMAL',
      price_in_purchased_currency: price,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: BrazeStore.APP_STORE,
      transaction_id: transaction.transactionId,
      type: eventType
    }
  };
}

function toCustomEvent(
  uuid: string,
  eventType: BrazeEventName,
  product: Product,
  transaction: AppleTransaction,
  config: AppleConfig
): BrazeCustomEvent {
  const price = toPriceInOriginalCurrency(eventType, transaction);
  const transactionDateIso = toDateInIso(eventType, transaction);

  return {
    external_id: uuid,
    name: eventType.toLowerCase(),
    app_id: config.BRAZE_APPLE_APP_ID,
    time: transactionDateIso,
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      currency: transaction.currency || 'USD',
      environment: 'PRODUCTION',
      event_timestamp_ms: transactionDateIso,
      expiration_at_ms: transaction.expiresDate
        ? new Date(transaction.expiresDate).getTime()
        : null,
      original_transaction_id: transaction.originalTransactionId,
      period_type: transaction.offerType === 1 ? 'TRIAL' : 'NORMAL',
      price: price,
      price_in_purchased_currency: price,
      purchased_at_ms: new Date(transaction.purchaseDate).getTime(),
      product_id: product.productNamespace,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: BrazeStore.APP_STORE,
      transaction_id: transaction.transactionId,
      type: eventType
    }
  };
}

function toDateInIso(eventType: string, transaction: AppleTransaction) {
  return new Date(
    (eventType === BrazeEventName.CANCELLATION
      ? transaction.revocationDate
      : transaction.purchaseDate) || transaction.purchaseDate
  ).toISOString();
}

function toPriceInOriginalCurrency(
  eventType: BrazeEventName,
  transaction: AppleTransaction
): number {
  const price = transaction.price / 1000 || 0;
  return price * (eventType === BrazeEventName.CANCELLATION ? -1 : 1);
}

export async function sendToBraze(
  trackRequest: BrazeTrackRequest,
  config: AppleConfig
) {
  try {
    const response = await axios.post(
      `${config.BRAZE_API_ENDPOINT}/users/track`,
      trackRequest,
      {
        headers: {
          Authorization: `Bearer ${config.BRAZE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.message !== 'success') {
      throw new Error(`Braze API returned: ${response.data.message}`);
    }

    return response.data;
  } catch (error: any) {
    console.error(`Error sending to Braze: ${error.message}`);
    throw error;
  }
}
