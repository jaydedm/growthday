import { BrazeEventName, BrazeStore } from '../types/types-braze';
import { fetchProduct, NimbusProduct } from '../client/nimbus-client';
import { Stripe } from 'stripe';

export const ONE_DAY_IN_SECONDS = 86400;

export function getSubscriptionExpiry(expiry: number | undefined): number {
  return ((expiry ?? 0) + ONE_DAY_IN_SECONDS) * 1000;
}

/**
 * Maps `customer` field from various Stripe events to customer ID.
 */
export function toCustomerId(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null
): string {
  const customerId = typeof customer === 'string' ? customer : customer?.id;

  if (!customerId) {
    throw new Error('No customer ID in webhook event');
  }

  return customerId;
}

export function toBrazeEventTypeForPurchase(
  invoice: Stripe.Invoice,
  subscription: Stripe.Subscription | null
): BrazeEventName | null {
  // In case of one time purchases
  if (!subscription) return null;

  // Timestamp when the invoice was created
  const createdAt = invoice.created;
  // Reason for the invoice generation
  const billingReason = invoice.billing_reason;
  // Start of the invoice period (start of a new cycle for a subscription)
  // This is different to `invoice.period_start` which looks back one period
  // for subscription invoice.
  // Trial conversion event will contain:
  // `invoice.period_start` - trial start date
  // invoice.lines.date[0].period_start - trial conversion date
  const invoiceNewCycleStart = invoice.lines.data[0].period.start;

  // Trial end timestamp, null if no trial
  const trialEnd = subscription.trial_end;

  // Case 1: Trial started
  if (
    billingReason === 'subscription_create' &&
    trialEnd &&
    createdAt <= trialEnd
  ) {
    return BrazeEventName.TRIAL_STARTED;
  }
  // Case 2: First invoice after trial (Subscription Cycle)
  else if (
    billingReason === 'subscription_cycle' &&
    trialEnd &&
    trialEnd === invoiceNewCycleStart
  ) {
    return BrazeEventName.TRIAL_CONVERTED;
  }
  // Case 3: Initial purchase without trial
  else if (
    billingReason === 'subscription_create' &&
    (!trialEnd || trialEnd === 0)
  ) {
    return BrazeEventName.INITIAL_PURCHASE;
  }
  // Case 4: Renewal invoice
  else if (billingReason === 'subscription_cycle') {
    return BrazeEventName.RENEWAL;
  }

  return null;
}

export function toBrazeEventTypeForUpdate(
  subscription: Stripe.Subscription,
  stripeEventType: Stripe.Event.Type
): BrazeEventName | null {
  if (stripeEventType === 'customer.subscription.deleted') {
    if (subscription.trial_end) {
      // Case 1: Trial cancelled
      return BrazeEventName.TRIAL_CANCELLED;
    } else if (subscription.status === 'canceled') {
      // Case 2: Non-trial subscription cancelled
      return BrazeEventName.CANCELLATION;
    } else {
      // Case 3: Non-trial subscription cancelled
      return BrazeEventName.EXPIRATION;
    }
  } else if (subscription.cancel_at_period_end) {
    return BrazeEventName.CANCELLATION;
  }

  return null;
}

/**
 * Retrieves `priceId` and `productId` from Invoice line item and fetches
 * the associated product from `nimbus`.
 *
 * @see {@link https://docs.stripe.com/api/invoices/object}
 */
export async function mapInvoiceToProduct(
  invoice: Stripe.Invoice,
  store: BrazeStore
): Promise<NimbusProduct> {
  const lineItem = invoice.lines.data[0];
  const priceId = lineItem?.price?.id;
  const productId = lineItem?.price?.product as string;

  return mapToProduct(priceId, productId, store);
}

/**
 * Retrieves `priceId` and `productId` from Subscription and fetches
 * the associated product from `nimbus`.
 *
 * @see {@link https://docs.stripe.com/api/subscriptions/object}
 */
export async function mapSubscriptionToProduct(
  subscription: Stripe.Subscription,
  store: BrazeStore
): Promise<NimbusProduct> {
  const item = subscription.items.data[0];
  const priceId = item?.price?.id;
  const productId = (item?.price?.product as string) || '';

  return mapToProduct(priceId, productId, store);
}

export async function mapToProduct(
  priceId: string | null | undefined,
  productId: string | null | undefined,
  store: BrazeStore
): Promise<NimbusProduct> {
  if (!priceId) {
    throw new Error('Price id is missing on line item');
  }
  if (!productId) {
    throw new Error('Product id is missing on line item');
  }
  return await fetchProduct(store, productId, priceId);
}

export function getMetadata(
  subscription: Stripe.Subscription | null,
  key: string
): string | undefined {
  const metadata = subscription?.metadata;
  return metadata?.[key.toUpperCase()] || metadata?.[key.toLowerCase()];
}
