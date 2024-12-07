import { promises as fs } from 'fs';
import pLimit from 'p-limit';
import {
  buildBrazeAttributes,
  getBrazeEventsFromSubscription,
  getBrazeInvoiceEvents
} from './braze.js';
import {
  failureWriter,
  parseCSV,
  saveProcessedItems,
  successWriter
} from './utils/csv-utils.js';
import { sendToBraze } from '../../common/braze-client.js';
import { BrazeTrackRequest } from '@/common/types/types-braze';
import { UserData } from './types';
import { stripeClient } from './stripe';

//TODO: This must be in sync with LIVE lambda !!!
const TIME_CUT_TIMESTAMP = 1731412800;

const RC_V2_KEY = process.env.RC_V2_KEY || '';
const BRAZE_API_ENDPOINT = process.env.BRAZE_API_ENDPOINT || '';
const BRAZE_API_KEY = process.env.BRAZE_API_KEY || '';

// Constants and Enums
const BATCH_SIZE = 5;
const RETRY_DELAY = 5000;

// Cache and tracking
const processedSubscriptions = new Set();
const processedInvoices = new Set();
const customerUuidMap = new Map();
const userDataMap = new Map<string, UserData>();

// Cache initialization and management
async function initializeCache() {
  try {
    const userData = await fs.readFile('data/users.csv', 'utf-8');
    const userRows: any = await parseCSV(userData);
    userRows.forEach((row: any) => {
      userDataMap.set(row.uuid, {
        email: row.email,
        fullName: row.fullName,
        phone: row.phoneNumber,
        zipCode: row.zipCode,
        region: row.region,
        iso2: row.iso2
      });
    });

    const processedData = await fs.readFile(
      'output/processed_items.csv',
      'utf-8'
    );
    const processedRows = await parseCSV(processedData);
    processedRows.forEach((row) => {
      if (row.type === 'subscription') processedSubscriptions.add(row.id);
      if (row.type === 'invoice') processedInvoices.add(row.id);
    });

    const customerData = await fs.readFile(
      'data/customer_uuid_map.csv',
      'utf-8'
    );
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
    let startingAfter: string | undefined = undefined;
    let batchNumber = 1;

    while (hasMore) {
      console.log(`\nProcessing subscription batch #${batchNumber}...`);

      const subscriptions = await stripeClient.subscriptions.list({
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
      const newlyProcessed: string[] = subscriptions.data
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
  const newlyProcessed = new Set<string>();

  for (const invoice of invoices) {
    if (
      invoice.created > TIME_CUT_TIMESTAMP ||
      processedInvoices.has(invoice.id)
    ) {
      continue;
    }

    promises.push(
      // @ts-ignore
      limit(async () => {
        try {
          const customerId = invoice.customer;
          const uuid = await getCustomerUuid(customerId);

          if (!uuid) throw new Error('UUID not found');

          const attributes = await buildBrazeAttributes(
            userDataMap,
            uuid,
            customerId,
            { RC_V2_KEY }
          );

          const brazeEvents = await getBrazeInvoiceEvents(invoice, uuid);
          const brazeTrackRequest: BrazeTrackRequest = {
            attributes: attributes ? [attributes] : [],
            purchases: brazeEvents.purchases,
            events: brazeEvents.events
          };
          await sendToBraze(brazeTrackRequest, {
            BRAZE_API_ENDPOINT,
            BRAZE_API_KEY
          });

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
        } catch (error: any) {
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
    // @ts-ignore
    await saveProcessedItems([...newlyProcessed], 'invoice');
  }
}

async function fetchInvoices() {
  let hasMore = true;
  let startingAfter: string | undefined = undefined;
  let batchNumber = 1;

  while (hasMore) {
    try {
      console.log(`\nFetching invoice batch #${batchNumber}...`);

      const response = await stripeClient.invoices.list({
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

  const customer: any = await stripeClient.customers.retrieve(customerId);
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

    const attributes = await buildBrazeAttributes(
      userDataMap,
      uuid,
      customerId,
      { RC_V2_KEY }
    );

    const brazeTrackRequest: BrazeTrackRequest = {
      attributes: attributes ? [attributes] : [],
      purchases: brazeEvents.purchases,
      events: brazeEvents.events
    };

    if (
      brazeTrackRequest.purchases?.length ||
      brazeTrackRequest.events?.length
    ) {
      await sendToBraze(brazeTrackRequest, {
        BRAZE_API_ENDPOINT,
        BRAZE_API_KEY
      });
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
  } catch (error: any) {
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
