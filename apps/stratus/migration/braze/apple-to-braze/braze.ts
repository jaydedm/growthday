import axios from 'axios';
import { getEntitlementsWithCache } from '../../common/entitlements';
import { getSubscriptionsWithCache } from './utils/subscription';
import { getMembershipStatusWithCache } from './utils/membership-status';
import phone from 'phone';
import {
  BrazeCustomEvent,
  BrazePurchase,
  BrazeStore,
  BrazeTrackRequest,
  BrazeUserAttributes
} from '@/common/types/types-braze';
import { APPLE_PRODUCTS_MAP } from '../../common/products';

enum PurchaseEventType {
  CANCELLED = 'cancellation',
  INITIAL_PURCHASE = 'initial_purchase',
  NON_SUBSCRIPTION_PURCHASE = 'non_subscription_purchase',
  RENEWAL = 'renewal',
  TRIAL_COMPLETED = 'trial_converted',
  TRIAL_STARTED = 'trial_started'
}

export async function buildBrazeAttributes(
  userMap,
  uuid: string,
  config: any
): Promise<BrazeUserAttributes> {
  const [activeEntitlements, subscriptions] = await Promise.all([
    getEntitlementsWithCache(uuid, config),
    getSubscriptionsWithCache(uuid, config)
  ]);

  const membershipStatus = getMembershipStatusWithCache(uuid, subscriptions);
  const phn = phone(userMap.phone);

  return {
    external_id: uuid,
    email: userMap.email,
    first_name: userMap.first_name,
    last_name: userMap.last_name,
    phone: phn.phoneNumber,
    country: phn.countryIso2,
    active_entitlement_ids: activeEntitlements,
    gd_membership_status: membershipStatus
  };
}

export function analyzeSubscriptionHistory(
  transactions: any,
  uuid: string,
  config: any
): {
  purchases: BrazePurchase[];
  events: BrazeCustomEvent[];
} {
  const sortedTransactions = transactions.sort(
    (a, b) =>
      new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime()
  );

  const purchaseEvents: BrazePurchase[] = [];
  const customEvents: BrazeCustomEvent[] = [];

  for (const transaction of sortedTransactions) {
    const eventType = determineEventType(transaction, sortedTransactions);
    const eventTime = new Date(transaction.purchaseDate).toISOString();
    const product = APPLE_PRODUCTS_MAP.get(transaction.productId);

    if (!product) {
      throw new Error(
        `Product not found for product id: ${transaction.productId}`
      );
    }

    if (
      eventType === PurchaseEventType.INITIAL_PURCHASE ||
      eventType === PurchaseEventType.RENEWAL ||
      eventType === PurchaseEventType.TRIAL_COMPLETED ||
      eventType === PurchaseEventType.NON_SUBSCRIPTION_PURCHASE
    ) {
      purchaseEvents.push({
        external_id: uuid,
        app_id: config.BRAZE_APPLE_APP_ID,
        product_id: product.productNamespace,
        currency: transaction.currency || 'USD',
        price: transaction.price / 1000 || 0,
        quantity: 1,
        time: eventTime,
        properties: {
          billing_interval: product.billingInterval,
          business_unit: product.businessUnit,
          category: product.productCategory,
          original_transaction_id: transaction.originalTransactionId,
          period_type: transaction.offerType === 1 ? 'TRIAL' : 'NORMAL',
          price_in_purchased_currency: transaction.price / 1000 || 0,
          source_price_id: product.priceId,
          source_product_id: product.productId,
          store: BrazeStore.APP_STORE,
          transaction_id: transaction.transactionId,
          type: eventType
        }
      });
    }

    customEvents.push({
      external_id: uuid,
      name: eventType.toLowerCase(),
      app_id: config.BRAZE_APPLE_APP_ID,
      time: eventTime,
      properties: {
        billing_interval: product.billingInterval,
        business_unit: product.businessUnit,
        category: product.productCategory,
        currency: transaction.currency || 'USD',
        environment: 'PRODUCTION',
        event_timestamp_ms: eventTime,
        expiration_at_ms: transaction.expiresDate
          ? new Date(transaction.expiresDate).getTime()
          : null,
        original_transaction_id: transaction.originalTransactionId,
        period_type: transaction.offerType === 1 ? 'TRIAL' : 'NORMAL',
        price: transaction.price / 1000 || 0,
        price_in_purchased_currency: transaction.price / 1000 || 0,
        purchased_at_ms: new Date(transaction.purchaseDate).getTime(),
        product_id: product.productNamespace,
        source_price_id: product.priceId,
        source_product_id: product.productId,
        store: BrazeStore.APP_STORE,
        transaction_id: transaction.transactionId,
        type: eventType
      }
    });

    console.log(
      eventType,
      eventTime,
      product.productNamespace,
      transaction.productId,
      transaction.originalTransactionId
    );
  }

  console.log('\nBraze Events Summary');
  console.log('===================');
  console.log(`UUID: ${uuid}`);
  console.log(`Purchase Events: ${purchaseEvents.length}`);
  console.log(`Custom Events: ${customEvents.length}`);

  return { purchases: purchaseEvents, events: customEvents };
}

export function determineEventType(transaction, allTransactions) {
  const { offerType, transactionReason, productId, purchaseDate, type } =
    transaction;

  if (type === 'Non-Renewing Subscription') {
    return 'non_subscription_purchase';
  }

  // Trial Started
  if (transactionReason === 'PURCHASE' && offerType === 1) {
    return PurchaseEventType.TRIAL_STARTED;
  }

  // Check for Trial Conversion or Renewal
  if (transactionReason === 'RENEWAL') {
    const purchaseTimestamp = new Date(purchaseDate).getTime();
    const seventeenDaysMs = 17 * 24 * 60 * 60 * 1000;

    // Look for a trial start in the past 17 days
    const recentTrialStart = allTransactions.find(
      (t) =>
        t.transactionReason === 'PURCHASE' &&
        t.offerType === 1 &&
        t.productId === productId &&
        purchaseTimestamp - new Date(t.purchaseDate).getTime() <=
          seventeenDaysMs
    );

    return recentTrialStart
      ? PurchaseEventType.TRIAL_COMPLETED
      : PurchaseEventType.RENEWAL;
  }

  // Initial Purchase
  if (
    transactionReason === 'PURCHASE' &&
    (offerType === 0 || offerType === undefined)
  ) {
    return PurchaseEventType.INITIAL_PURCHASE;
  }

  return '';
}

export async function sendToBraze(trackRequest: BrazeTrackRequest, config) {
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
