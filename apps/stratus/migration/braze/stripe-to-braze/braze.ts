import { getEntitlementsWithCache } from '../../common/entitlements';
import { splitName } from '../../common/utils';
import { getMembershipStatusWithCache } from './utils/membership-status';
import {
  BrazeCustomEvent,
  BrazeEventName,
  BrazePurchase,
  BrazeStore,
  BrazeUserAttributes
} from '@/common/types/types-braze';
import { STRIPE_GROWTHDAYINC_PRODUCTS_MAP } from '../../common/products';
import { UserData } from './types';
import { stripeClient } from './stripe';

enum SubscriptionEventType {
  INITIAL_PURCHASE = 'initial_purchase',
  RENEWAL = 'renewal',
  TRIAL_STARTED = 'trial_started',
  TRIAL_COMPLETED = 'trial_converted',
  TRIAL_CANCELLED = 'trial_cancelled',
  TRIAL_EXPIRED = 'expiration',
  CANCELLED = 'cancellation',
  EXPIRED = 'expiration'
}

export async function buildBrazeAttributes(
  userDataMap: Map<string, UserData>,
  uuid: string,
  customerId: string,
  config: { RC_V2_KEY: string }
): Promise<BrazeUserAttributes | null> {
  const userData = userDataMap.get(uuid);
  if (!userData) return null;

  const [activeEntitlements, membershipStatus] = await Promise.all([
    getEntitlementsWithCache(uuid, config),
    getMembershipStatusWithCache(uuid, customerId)
  ]);

  // Split the full name into first and last name
  const { firstName, lastName } = splitName(userData.fullName);

  return {
    external_id: uuid,
    email: userData.email,
    first_name: firstName,
    last_name: lastName,
    phone: userData.phone,
    active_entitlement_ids: activeEntitlements,
    gd_membership_status: membershipStatus,
    stripe_customer_id: customerId
  };
}

export async function getBrazeEventsFromSubscription(
  subscription: any,
  uuid: string
): Promise<{ purchases: BrazePurchase[]; events: BrazeCustomEvent[] }> {
  const purchaseEvents: BrazePurchase[] = [];
  const customEvents: BrazeCustomEvent[] = [];

  // Get all invoices for this subscription
  let allInvoices: any[] = [];
  let invoices: any;

  try {
    // @ts-ignore
    invoices = await stripeClient.invoices.list({
      subscription: subscription.id,
      limit: 100,
      status: 'paid'
    });
  } catch (error: any) {
    console.error('Error in invoice braze events:', error);
  }

  allInvoices = allInvoices.concat(invoices.data);

  // Sort invoices by date
  const sortedInvoices = allInvoices.sort(
    (a: any, b: any) => a.created - b.created
  );

  const firstProductId = subscription.items.data[0]?.price.id;
  const product = STRIPE_GROWTHDAYINC_PRODUCTS_MAP.get(firstProductId);

  if (!product) {
    throw new Error(`Product not found for product id: ${firstProductId}`);
  }

  // Handle trial events
  if (subscription.trial_start && subscription.trial_end) {
    // Trial Started
    customEvents.push(
      toCustomEvent(
        uuid,
        SubscriptionEventType.TRIAL_STARTED,
        subscription.trial_start,
        subscription
      )
    );

    // Check if trial was cancelled or expired
    if (
      subscription.canceled_at &&
      subscription.canceled_at <= subscription.trial_end
    ) {
      // Trial cancelled
      customEvents.push(
        toCustomEvent(
          uuid,
          SubscriptionEventType.TRIAL_CANCELLED,
          subscription.canceled_at,
          subscription
        )
      );
    } else if (
      subscription.ended_at &&
      subscription.ended_at <= subscription.trial_end
    ) {
      // Trial expired
      customEvents.push(
        toCustomEvent(
          uuid,
          SubscriptionEventType.TRIAL_EXPIRED,
          subscription.ended_at,
          subscription
        )
      );
    }
  }

  // Handle cancellation and expiration
  if (
    subscription.canceled_at &&
    subscription.canceled_at > (subscription.trial_end || 0)
  ) {
    // Trial cancelled
    customEvents.push(
      toCustomEvent(
        uuid,
        SubscriptionEventType.CANCELLED,
        subscription.canceled_at,
        subscription
      )
    );
  } else if (
    subscription.ended_at &&
    subscription.ended_at > (subscription.trial_end || 0)
  ) {
    // Trial expired
    customEvents.push(
      toCustomEvent(
        uuid,
        SubscriptionEventType.EXPIRED,
        subscription.ended_at,
        subscription
      )
    );
  }

  // Process invoices for purchase events
  for (const invoice of sortedInvoices) {
    // @ts-ignore
    if (!invoice.paid) continue;
    // @ts-ignore
    if (invoice.created > TIME_CUT_TIMESTAMP) continue;

    const eventType = determineStripeEventType(
      invoice,
      sortedInvoices,
      subscription
    );
    if (!eventType) {
      console.info(`Event type for user ${uuid} is empty, skipping`);
      continue;
    }

    if (
      [
        SubscriptionEventType.INITIAL_PURCHASE,
        SubscriptionEventType.RENEWAL,
        SubscriptionEventType.TRIAL_COMPLETED
      ].includes(eventType)
    ) {
      purchaseEvents.push(
        toPurchaseEvent(uuid, eventType, invoice, subscription)
      );
    }
  }

  return { purchases: purchaseEvents, events: customEvents };
}

export async function getBrazeInvoiceEvents(
  invoice: any,
  uuid: string
): Promise<{
  purchases: BrazePurchase[];
  events: BrazeCustomEvent[];
}> {
  const purchaseEvents: BrazePurchase[] = [];
  // This will always be empty for invoices
  const customEvents: BrazeCustomEvent[] = [];

  // Skip if invoice is not paid
  if (!invoice.paid || invoice.amount_paid <= 0) {
    return { purchases: purchaseEvents, events: customEvents };
  }

  // Get the product ID from the invoice line items
  // We expect one-time purchases to have a single line item
  const productId = invoice.lines.data[0]?.price;
  const eventTime = new Date(invoice.created * 1000).toISOString();
  const amount = invoice.amount_paid;
  const currency = invoice.currency.toUpperCase();
  const product = STRIPE_GROWTHDAYINC_PRODUCTS_MAP.get(productId);

  if (!product) {
    throw new Error(`Product not found for product id: ${productId}`);
  }

  purchaseEvents.push({
    external_id: uuid,
    product_id: productId,
    currency,
    price: amount / 100, // Convert cents to dollars
    quantity: 1,
    time: eventTime,
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      customer_tax_exempt: invoice.customer_tax_exempt,
      period_type: 'NORMAL',
      price_in_purchased_currency: amount / 100,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: BrazeStore.STRIPE_GROWTHDAYINC,
      transaction_id: invoice.id,
      type: BrazeEventName.NON_SUBSCRIPTION_PURCHASE,

      // Additional properties that might be useful
      invoice_number: invoice.number,
      tax_amounts: invoice.tax_amounts?.map((tax) => ({
        amount: tax.amount / 100,
        tax_rate: tax.tax_rate
      })),
      total_tax_amounts: invoice.total_tax_amounts?.map((tax) => ({
        amount: tax.amount / 100,
        tax_rate: tax.tax_rate
      })),
      subtotal: invoice.subtotal / 100,
      total: invoice.total / 100
    }
  });

  return {
    purchases: purchaseEvents,
    events: customEvents
  };
}

function determineStripeEventType(
  invoice: any,
  allInvoices: any[],
  subscription: any
) {
  const isFirstInvoice = allInvoices[0].id === invoice.id;
  const invoiceDate = invoice.created;

  // Check if this is a trial conversion
  if (
    subscription.trial_end &&
    invoiceDate >= subscription.trial_end &&
    isWithinDays(invoiceDate, subscription.trial_end, 17)
  ) {
    return SubscriptionEventType.TRIAL_COMPLETED;
  }

  // Initial purchase (first non-zero invoice)
  if (isFirstInvoice && invoice.amount_paid > 0) {
    return SubscriptionEventType.INITIAL_PURCHASE;
  }

  // Renewal (subsequent non-zero invoices)
  if (!isFirstInvoice && invoice.amount_paid > 0) {
    return SubscriptionEventType.RENEWAL;
  }

  return null;
}

function toCustomEvent(
  uuid: string,
  eventType: SubscriptionEventType,
  eventTime: number,
  subscription: any
): BrazeCustomEvent {
  const firstPriceId = subscription.items.data[0]?.price.id;
  const product = STRIPE_GROWTHDAYINC_PRODUCTS_MAP.get(firstPriceId);

  if (!product) {
    throw new Error(`Product not found for product id: ${firstPriceId}`);
  }

  return {
    external_id: uuid,
    name: eventType.toLowerCase(),
    time: new Date(eventTime * 1000).toISOString(),
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      environment: 'PRODUCTION',
      event_timestamp_ms: eventTime * 1000,
      expiration_at_ms: eventTime * 1000,
      period_type: 'TRIAL',
      product_id: product.productNamespace,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: BrazeStore.STRIPE_GROWTHDAYINC,
      type: eventType
    }
  };
}

function toPurchaseEvent(
  uuid: string,
  eventType: string,
  invoice: any,
  subscription: any
): BrazePurchase {
  const eventTime = new Date(invoice.created * 1000).toISOString();
  const amount = invoice.amount_paid;
  const currency = invoice.currency.toUpperCase();
  const firstProductId = subscription.items.data[0]?.price.id;
  const product = STRIPE_GROWTHDAYINC_PRODUCTS_MAP.get(firstProductId);

  if (!product) {
    throw new Error(`Product not found for product id: ${firstProductId}`);
  }

  return {
    external_id: uuid,
    product_id: product.productNamespace,
    currency,
    price: amount / 100,
    quantity: 1,
    time: eventTime,
    properties: {
      billing_interval: product.billingInterval,
      business_unit: product.businessUnit,
      category: product.productCategory,
      period_type:
        subscription.trial_end && invoice.created <= subscription.trial_end
          ? 'TRIAL'
          : 'NORMAL',
      price_in_purchased_currency: amount / 100,
      source_price_id: product.priceId,
      source_product_id: product.productId,
      store: BrazeStore.STRIPE_GROWTHDAYINC,
      transaction_id: invoice.id,
      type: eventType
    }
  };
}

function isWithinDays(timestamp1: number, timestamp2: number, days: number) {
  const diffMs = Math.abs(timestamp1 - timestamp2) * 1000;
  const dayMs = days * 24 * 60 * 60 * 1000;
  return diffMs <= dayMs;
}
