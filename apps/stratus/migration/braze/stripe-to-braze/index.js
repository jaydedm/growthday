import { promises as fs } from 'fs';
import pLimit from 'p-limit';
import Stripe from 'stripe';
import { buildBrazeAttributes } from './braze.js';
import {
  failureWriter,
  parseCSV,
  saveProcessedItems,
  successWriter
} from './utils/csv-utils.js';
import { sendToBraze } from '../../common/braze-client.js';

// Initialize Stripe with API key
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY;
const RC_V2_KEY = process.env.RC_V2_KEY;
const BRAZE_URL = process.env.BRAZE_API_ENDPOINT;
const BRAZE_KEY = process.env.BRAZE_API_KEY;

const stripe = new Stripe(STRIPE_KEY);

// Constants and Enums
const BATCH_SIZE = 5;
const RETRY_DELAY = 5000;

const SubscriptionEventType = {
  INITIAL_PURCHASE: 'initial_purchase',
  RENEWAL: 'renewal',
  TRIAL_STARTED: 'trial_started',
  TRIAL_COMPLETED: 'trial_converted',
  TRIAL_CANCELLED: 'trial_cancelled',
  TRIAL_EXPIRED: 'expiration',
  CANCELLED: 'cancellation',
  EXPIRED: 'expiration'
};

// Cache and tracking
const processedSubscriptions = new Set();
const processedInvoices = new Set();
const customerUuidMap = new Map();
const userDataMap = new Map();

// Cache initialization and management
async function initializeCache() {
  try {
    const userData = await fs.readFile('users.csv', 'utf-8');
    const userRows = await parseCSV(userData);
    userRows.forEach((row) => {
      userDataMap.set(row.uuid, {
        email: row.email,
        fullName: row.fullName,
        phone: row.phoneNumber,
        zipCode: row.zipCode,
        region: row.region,
        iso2: row.iso2
      });
    });

    const processedData = await fs.readFile('processed_items.csv', 'utf-8');
    const processedRows = await parseCSV(processedData);
    processedRows.forEach((row) => {
      if (row.type === 'subscription') processedSubscriptions.add(row.id);
      if (row.type === 'invoice') processedInvoices.add(row.id);
    });

    const customerData = await fs.readFile('customer_uuid_map.csv', 'utf-8');
    const customerRows = await parseCSV(customerData);
    customerRows.forEach((row) => {
      customerUuidMap.set(row.customerId, row.uuid);
    });

    console.log(
      `Loaded ${processedSubscriptions.size} processed subscriptions`
    );
    console.log(`Loaded ${processedInvoices.size} processed invoices`);
    console.log(`Loaded ${customerUuidMap.size} customer UUID mappings`);
    console.log(`Loaded ${userDataMap.size} user data records`);
  } catch (error) {
    console.log('No existing cache files found, starting fresh');
  }
}

function isWithinDays(timestamp1, timestamp2, days) {
  const diffMs = Math.abs(timestamp1 - timestamp2) * 1000;
  const dayMs = days * 24 * 60 * 60 * 1000;
  return diffMs <= dayMs;
}

// Main entry point
async function main() {
  try {
    await initializeCache();
    await migrateSubscriptions();
    await fetchInvoices();
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Fatal error:', error);
  }
}

// Start the migration
main().catch(console.error);

async function migrateSubscriptions() {
  try {
    let hasMore = true;
    let startingAfter = undefined;
    let batchNumber = 1;

    while (hasMore) {
      console.log(`\nProcessing subscription batch #${batchNumber}...`);

      const subscriptions = await stripe.subscriptions.list({
        limit: 100,
        status: 'active',
        starting_after: startingAfter
      });

      hasMore = subscriptions.has_more;
      if (subscriptions.data.length > 0) {
        startingAfter = subscriptions.data[subscriptions.data.length - 1].id;
      }

      const limit = pLimit(BATCH_SIZE);
      const batchPromises = subscriptions.data.map((subscription) =>
        limit(() => processSubscription(subscription))
      );

      const results = await Promise.allSettled(batchPromises);

      // Track newly processed subscriptions in this batch
      const newlyProcessed = subscriptions.data
        .filter((_, index) => results[index].status === 'fulfilled')
        .map((sub) => sub.id);

      // Save cache after each batch
      if (newlyProcessed.length > 0) {
        await saveProcessedItems(newlyProcessed, 'subscription');
      }

      // Log batch results
      const batchStats = results.reduce(
        (acc, result) => {
          if (result.status === 'fulfilled') {
            acc[result.value]++;
          } else {
            acc.failed++;
          }
          return acc;
        },
        { success: 0, failed: 0, skipped: 0 }
      );

      console.log(`
        Batch #${batchNumber} complete:
        Successful: ${batchStats.success}
        Failed: ${batchStats.failed}
        Skipped: ${batchStats.skipped}
        Total processed: ${processedSubscriptions.size}
      `);

      batchNumber++;

      // Handle rate limiting
      if (
        results.some(
          (r) =>
            r.status === 'rejected' && r.reason?.message?.includes('rate limit')
        )
      ) {
        console.log(`Rate limit hit, waiting ${RETRY_DELAY}ms...`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
      }
    }
  } catch (error) {
    console.error('Error in subscription migration:', error);
    throw error;
  }
}

async function processInvoiceChunk(invoices) {
  const limit = pLimit(BATCH_SIZE);
  const promises = [];
  const newlyProcessed = new Set();

  for (const invoice of invoices) {
    if (invoice.created > 1731412800 || processedInvoices.has(invoice.id)) {
      continue;
    }

    promises.push(
      limit(async () => {
        try {
          const customerId = invoice.customer;
          const uuid = await getCustomerUuid(customerId);

          if (!uuid) throw new Error('UUID not found');

          const brazeEvents = await getBrazeInvoiceEvents(invoice);
          const brazeTrackRequest = {
            attributes: [await buildBrazeAttributes(uuid, customerId)],
            purchases: brazeEvents.purchases,
            events: brazeEvents.events
          };
          await sendToBraze(brazeTrackRequest);

          processedInvoices.add(invoice.id);
          newlyProcessed.add(invoice.id);

          await successWriter.writeRecords([
            {
              customerId,
              subscriptionId: invoice.id,
              uuid,
              timestamp: new Date().toISOString()
            }
          ]);
        } catch (error) {
          await failureWriter.writeRecords([
            {
              customerId: invoice.customer,
              subscriptionId: invoice.id,
              uuid: (await getCustomerUuid(invoice.customer)) || 'N/A',
              error: error.message,
              timestamp: new Date().toISOString()
            }
          ]);
        }
      })
    );
  }

  await Promise.all(promises);

  // Save cache for this chunk
  if (newlyProcessed.size > 0) {
    await saveProcessedItems([...newlyProcessed], 'invoice');
  }
}

async function getBrazeInvoiceEvents(invoice, uuid) {
  const purchaseEvents = [];
  const customEvents = []; // This will always be empty for invoices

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

  purchaseEvents.push({
    external_id: uuid,
    product_id: productId,
    currency,
    price: amount / 100, // Convert cents to dollars
    quantity: 1,
    time: eventTime,
    properties: {
      period_type: 'NORMAL',
      price_in_purchased_currency: amount / 100,
      store: 'STRIPE',
      transaction_id: invoice.id,
      type: 'non_subscription_purchase',
      // Additional properties that might be useful
      invoice_number: invoice.number,
      customer_tax_exempt: invoice.customer_tax_exempt,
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

async function fetchInvoices() {
  let hasMore = true;
  let startingAfter = undefined;
  let batchNumber = 1;

  while (hasMore) {
    try {
      console.log(`\nFetching invoice batch #${batchNumber}...`);

      const response = await stripe.invoices.list({
        limit: 100,
        starting_after: startingAfter,
        status: 'paid'
      });

      const filteredInvoices = response.data.filter(
        (invoice) => invoice.billing_reason === 'manual'
      );

      if (filteredInvoices.length > 0) {
        await processInvoiceChunk(filteredInvoices);
      }

      console.log(`
        Batch #${batchNumber} complete:
        Total invoices: ${response.data.length}
        Filtered invoices: ${filteredInvoices.length}
        Total processed: ${processedInvoices.size}
      `);

      hasMore = response.has_more;
      if (hasMore) {
        startingAfter = response.data[response.data.length - 1].id;
      }

      batchNumber++;
      await new Promise((resolve) => setTimeout(resolve, 100)); // Rate limiting
    } catch (error) {
      console.error('Error in invoice batch:', error);
      hasMore = false;
    }
  }
}

async function getCustomerUuid(customerId) {
  if (customerUuidMap.has(customerId)) {
    return customerUuidMap.get(customerId);
  }

  const customer = await stripe.customers.retrieve(customerId);
  const uuid = customer.metadata.gdUuid;
  if (uuid) {
    customerUuidMap.set(customerId, uuid);
  }
  return uuid;
}

async function processSubscription(subscription) {
  const customerId = subscription.customer;

  const uuid = await getCustomerUuid(customerId);

  if (!uuid) {
    throw new Error('UUID not found for customer');
  }

  try {
    const brazeEvents = await getBrazeEventsFromSubscription(
      subscription,
      uuid
    );

    const brazeTrackRequest = {
      attributes: [await buildBrazeAttributes(uuid, customerId)],
      purchases: brazeEvents.purchases,
      events: brazeEvents.events
    };

    if (
      brazeTrackRequest.purchases.length > 0 ||
      brazeTrackRequest.events.length > 0
    ) {
      await sendToBraze(brazeTrackRequest);
    }

    await successWriter.writeRecords([
      {
        customerId,
        subscriptionId: subscription.id,
        uuid,
        timestamp: new Date().toISOString()
      }
    ]);

    processedSubscriptions.add(subscription.id);
    return 'success';
  } catch (error) {
    await failureWriter.writeRecords([
      {
        customerId,
        subscriptionId: subscription.id,
        uuid,
        error: error.message,
        timestamp: new Date().toISOString()
      }
    ]);
    return 'failed';
  }
}

async function getBrazeEventsFromSubscription(subscription, uuid) {
  const purchaseEvents = [];
  const customEvents = [];

  // Get all invoices for this subscription
  let allInvoices = [];
  let invoices;

  try {
    invoices = await stripe.invoices.list({
      subscription: subscription.id,
      limit: 100,
      status: 'paid'
    });
  } catch (err) {
    console.error('Error in invoice braze events:', err);
  }

  allInvoices = allInvoices.concat(invoices.data);

  // Sort invoices by date
  const sortedInvoices = allInvoices.sort((a, b) => a.created - b.created);

  // Handle trial events
  if (subscription.trial_start && subscription.trial_end) {
    // Trial Started
    customEvents.push({
      external_id: uuid,
      name: SubscriptionEventType.TRIAL_STARTED.toLowerCase(),
      time: new Date(subscription.trial_start * 1000).toISOString(),
      properties: {
        period_type: 'TRIAL',
        store: 'STRIPE',
        type: SubscriptionEventType.TRIAL_STARTED,
        environment: 'PRODUCTION',
        event_timestamp_ms: subscription.trial_start * 1000,
        expiration_at_ms: subscription.trial_end * 1000,
        product_id: subscription.items.data[0]?.price.id
      }
    });

    // Check if trial was cancelled or expired
    if (
      subscription.canceled_at &&
      subscription.canceled_at <= subscription.trial_end
    ) {
      customEvents.push({
        external_id: uuid,
        name: SubscriptionEventType.TRIAL_CANCELLED.toLowerCase(),
        time: new Date(subscription.canceled_at * 1000).toISOString(),
        properties: {
          period_type: 'TRIAL',
          store: 'STRIPE',
          type: SubscriptionEventType.TRIAL_CANCELLED,
          environment: 'PRODUCTION',
          event_timestamp_ms: subscription.canceled_at * 1000,
          product_id: subscription.items.data[0]?.price.id
        }
      });
    } else if (
      subscription.ended_at &&
      subscription.ended_at <= subscription.trial_end
    ) {
      customEvents.push({
        external_id: uuid,
        name: SubscriptionEventType.TRIAL_EXPIRED.toLowerCase(),
        time: new Date(subscription.ended_at * 1000).toISOString(),
        properties: {
          period_type: 'TRIAL',
          store: 'STRIPE',
          type: SubscriptionEventType.TRIAL_EXPIRED,
          environment: 'PRODUCTION',
          event_timestamp_ms: subscription.ended_at * 1000,
          product_id: subscription.items.data[0]?.price.id
        }
      });
    }
  }

  // Handle cancellation and expiration
  if (
    subscription.canceled_at &&
    subscription.canceled_at > (subscription.trial_end || 0)
  ) {
    customEvents.push({
      external_id: uuid,
      name: SubscriptionEventType.CANCELLED.toLowerCase(),
      time: new Date(subscription.canceled_at * 1000).toISOString(),
      properties: {
        store: 'STRIPE',
        type: SubscriptionEventType.CANCELLED,
        environment: 'PRODUCTION',
        event_timestamp_ms: subscription.canceled_at * 1000,
        product_id: subscription.items.data[0]?.price.id
      }
    });
  } else if (
    subscription.ended_at &&
    subscription.ended_at > (subscription.trial_end || 0)
  ) {
    customEvents.push({
      external_id: uuid,
      name: SubscriptionEventType.EXPIRED.toLowerCase(),
      time: new Date(subscription.ended_at * 1000).toISOString(),
      properties: {
        store: 'STRIPE',
        type: SubscriptionEventType.EXPIRED,
        environment: 'PRODUCTION',
        event_timestamp_ms: subscription.ended_at * 1000,
        product_id: subscription.items.data[0]?.price.id
      }
    });
  }

  // Process invoices for purchase events
  for (const invoice of sortedInvoices) {
    if (!invoice.paid) continue;

    if (invoice.created > 1731412800) continue;

    const eventType = determineStripeEventType(
      invoice,
      sortedInvoices,
      subscription
    );
    if (!eventType) continue;

    const eventTime = new Date(invoice.created * 1000).toISOString();
    const amount = invoice.amount_paid;
    const currency = invoice.currency.toUpperCase();
    const productId = subscription.items.data[0]?.price.id;

    if (
      [
        SubscriptionEventType.INITIAL_PURCHASE,
        SubscriptionEventType.RENEWAL,
        SubscriptionEventType.TRIAL_COMPLETED
      ].includes(eventType)
    ) {
      purchaseEvents.push({
        external_id: uuid,
        product_id: productId,
        currency,
        price: amount / 100,
        quantity: 1,
        time: eventTime,
        properties: {
          period_type:
            subscription.trial_end && invoice.created <= subscription.trial_end
              ? 'TRIAL'
              : 'NORMAL',
          price_in_purchased_currency: amount / 100,
          store: 'STRIPE',
          transaction_id: invoice.id,
          type: eventType
        }
      });
    }
  }

  return { purchases: purchaseEvents, events: customEvents };
}

function determineStripeEventType(invoice, allInvoices, subscription) {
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
