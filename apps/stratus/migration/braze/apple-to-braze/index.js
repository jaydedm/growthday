import {
  AppStoreServerAPIClient,
  Environment
} from '@apple/app-store-server-library';
import { readFile } from '@apple/app-store-server-library/dist/tests/util.js';
import axios from 'axios';
import { parse } from 'csv-parse';
import { createObjectCsvWriter } from 'csv-writer';
import { phone } from 'phone';
import fs from 'fs';

// Configuration and Constants
const config = {
  REVENUE_CAT_API_KEY: '',
  RC_V2_KEY: '',
  BRAZE_API_KEY: '',
  APP_ID: 'app5022f22f04',
  BRAZE_API_ENDPOINT: 'https://rest.iad-07.braze.com',
  // Braze DEV
  BRAZE_APPLE_APP_ID: 'a31ec993-2737-4970-a4f6-c0fe181f389a'
};

const issuerId = '';
const keyId = '';
const bundleId = 'com.growthday.app';
const filePath = './SubscriptionKey_3F7598CRXX.p8';
const environment = Environment.PRODUCTION;

// Cache Maps
const entitlementsCache = new Map();
const membershipStatusCache = new Map();
const subscriptionsCache = new Map();
const processedTransactions = new Map();

const BATCH_SIZE = 1;
const NOV_12_2024_UTC = new Date('2024-11-12T00:00:00Z').getTime();

// Constants for Membership Status
const ENTITLEMENT_MAP = {
  entl0195e6c83b: '01_STARTER',
  entl06593db927: '02_CONFIDENCE_MASTERCLASS',
  entl122ff218ed: '01_MASTERY',
  entl128f8a1133: '02_OVERCOME_STRESS_MASTERCLASS',
  entl1482a0322e: '02_HIGH_PERFORMANCE_GPS',
  entl190a6166d7: '03_CHPC',
  entl20055c1c56: '02_HPS',
  entl4decbc2157: '01_PRO',
  entl50058fc5c6: '02_SELF_DISCIPLINE_MASTERY_COLLECTION',
  entl5c855ad6da: '02_FOCUS_DISCIPLINE_MASTERCLASS',
  entl60b4f71c98: '02_WEALTH_HABIT_MASTERCLASS',
  entl80f6085a7e: '02_RELATIONSHIP_EVENT',
  entl9df49d5481: '01_AUDIO_COURSES',
  entla538d953a4: '05_TEAMS',
  entlaba5b92874: '02_PRODUCTIVITY_MASTERCLASS',
  entlb5e47058f6: '02_ADVANCED_HUMAN_BEHAVIOR_CHANGE_MASTERCLASS',
  entlb9a2081398: '02_MINDSET_RESILIENCE_MASTERCLASS',
  entlc58f4deb58: '02_PERSUASION_MASTERCLASS',
  entlc59c547968: '02_SUCCESS_ACCELERATOR',
  entlca19688456: '06_ULTRA',
  entld40f1b969f: '02_SECRETS_OF_THE_TOP_2',
  entlf8f52a393a: '01_VIDEO_COURSES'
};

const ENTITLEMENTS_TO_SKIP = new Set(['01_VIDEO_COURSES', '01_AUDIO_COURSES']);

const STATUSES_WITH_USER_ACCESS = [
  'active',
  'trialing',
  'is_grace_period',
  'in_billing_retry'
];

const MembershipStatus = {
  ACTIVE: 'active',
  CANCELLED: 'cancelled',
  GRACE_PERIOD: 'grace_period',
  TRIAL: 'trial',
  CANCELLED_TRIAL: 'cancelled_trial',
  GRACE_PERIOD_TRIAL: 'grace_period_trial',
  EXPIRED: 'expired',
  EXPIRED_PROMOTIONAL: 'expired_promotional',
  PAUSED: 'paused',
  UNKNOWN: 'unknown'
};

const PurchaseEventType = {
  TRIAL_STARTED: 'trial_started',
  TRIAL_COMPLETED: 'trial_converted',
  INITIAL_PURCHASE: 'initial_purchase',
  RENEWAL: 'renewal',
  CANCELLED: 'cancellation',
  NON_SUBSCRIPTION_PURCHASE: 'non_subscription_purchase'
};

// CSV Writers
const successWriter = createObjectCsvWriter({
  path: 'success.csv',
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' }
  ]
});

const failureWriter = createObjectCsvWriter({
  path: 'failure.csv',
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' },
    { id: 'error', title: 'ERROR' }
  ]
});

// CSV Writer for processed transactions
const processedWriter = createObjectCsvWriter({
  path: 'processed_transactions.csv',
  header: [
    { id: 'uuid', title: 'UUID' },
    { id: 'transactionId', title: 'TRANSACTION_ID' },
    { id: 'processedAt', title: 'PROCESSED_AT' }
  ]
});

// Apple Client Setup
const encodedKey = readFile(filePath);
const client = new AppStoreServerAPIClient(
  encodedKey,
  keyId,
  issuerId,
  bundleId,
  environment
);

// Utility Functions
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chunk = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

// Initialize processed transactions from CSV file
async function initializeProcessedTransactions(filePath) {
  const processedTransactions = new Map();

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    console.log(
      'No existing processed transactions file found. Starting fresh.'
    );
    return processedTransactions;
  }

  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        processedTransactions.set(row.TRANSACTION_ID, row.PROCESSED_AT);
      })
      .on('end', () => {
        console.log(
          `Loaded ${processedTransactions.size} processed transactions from file`
        );
        resolve(processedTransactions);
      })
      .on('error', (error) => {
        console.error('Error reading processed transactions file:', error);
        // Don't reject, return empty map instead
        resolve(new Map());
      });
  });
}

const processSingleTransaction = async (userMap, config) => {
  const { transactionId, uuid } = userMap;

  try {
    const response = await client.getTransactionHistory(
      transactionId,
      null,
      {}
    );

    // Track all processed transactions for this run
    const processedInThisRun = [];

    // Decode and filter transactions
    const validTransactions = [];

    for (const signedTransaction of response.signedTransactions) {
      const [, payload] = signedTransaction.split('.');
      let decodedTransaction;

      try {
        decodedTransaction = JSON.parse(
          Buffer.from(payload, 'base64').toString()
        );
      } catch (e) {
        console.error(`Failed to decode transaction: ${e.message}`);
        continue;
      }

      // Check if this individual transaction is already processed
      if (processedTransactions.has(decodedTransaction.transactionId)) {
        console.log(
          `Transaction ${decodedTransaction.transactionId} already processed, skipping`
        );
        continue;
      }

      // Check transaction date
      const transactionDate = new Date(
        decodedTransaction.purchaseDate
      ).getTime();
      if (transactionDate >= NOV_12_2024_UTC) {
        console.log(
          `Transaction ${decodedTransaction.transactionId} is after Nov 12th 2024, skipping`
        );
        continue;
      }

      validTransactions.push(decodedTransaction);
      processedInThisRun.push({
        uuid,
        transactionId: decodedTransaction.transactionId,
        processedAt: new Date().toISOString()
      });
    }

    if (validTransactions.length === 0) {
      console.log(
        `No valid unprocessed transactions found before cutoff date for ${transactionId}`
      );
      return { success: true, skipped: true };
    }

    const brazeEvents = analyzeSubscriptionHistory(validTransactions, uuid);

    const brazeAttributes = await buildBrazeAttributes(userMap, uuid);
    const brazeTrackRequest = {
      attributes: [brazeAttributes],
      purchases: brazeEvents.purchases,
      events: brazeEvents.events
    };

    await sendToBraze(brazeTrackRequest, config);

    // Record all processed transactions
    for (const processedRecord of processedInThisRun) {
      processedTransactions.set(
        processedRecord.transactionId,
        processedRecord.processedAt
      );
    }

    // Write all processed transactions to records
    await Promise.all([
      successWriter.writeRecords(
        processedInThisRun.map((record) => ({
          uuid: record.uuid,
          transactionId: record.transactionId
        }))
      ),
      processedWriter.writeRecords(processedInThisRun)
    ]);

    return { success: true };
  } catch (error) {
    await failureWriter.writeRecords([
      {
        uuid,
        transactionId,
        error: error.message
      }
    ]);

    return {
      success: false,
      error: error.message
    };
  }
};

const processTransactions = async (config, userMap) => {
  const batchSize = 1;
  const results = [];
  const entries = Array.from(userMap.values());
  const totalBatches = Math.ceil(entries.length / batchSize);

  for (let i = 0; i < entries.length; i += batchSize) {
    const batch = entries.slice(i, i + batchSize);
    const batchPromises = batch.map((userData) =>
      processSingleTransaction(userData, config)
    );

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    console.log(
      `Processed batch ${Math.floor(i / batchSize) + 1}/${totalBatches}`
    );
  }

  return results;
};

const readUsersCsv = () => {
  return new Promise((resolve, reject) => {
    const userMap = new Map();
    fs.createReadStream('apple_users.csv')
      .pipe(
        parse({
          columns: true,
          skip_empty_lines: true
        })
      )
      .on('data', (row) => {
        const [firstName, lastName] = (row.fullName || '').split(' ');
        userMap.set(row.uuid, {
          uuid: row.uuid,
          email: row.email,
          first_name: firstName || '',
          last_name: lastName || '',
          phone: row.phoneNumber,
          transactionId: row.transactionId
        });
      })
      .on('end', () => {
        resolve(userMap);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

async function main() {
  try {
    const [userMap, processedTransactions] = await Promise.all([
      readUsersCsv(),
      initializeProcessedTransactions('processed_transactions.csv')
    ]);

    // Make processedTransactions available to other functions
    global.processedTransactions = processedTransactions;

    await processTransactions(config, userMap);
  } catch (error) {
    console.error('Error during initialization:', error);
  }
}

// Start the process
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

export async function sendToBraze(trackRequest, config) {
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
  } catch (error) {
    console.error(`Error sending to Braze: ${error.message}`);
    throw error;
  }
}

async function getActiveEntitlements(uuid) {
  try {
    const response = await axios.get(
      `https://api.revenuecat.com/v2/projects/625793d6/customers/${uuid}/active_entitlements`,
      {
        headers: {
          Authorization: `Bearer ${config.RC_V2_KEY}`
        }
      }
    );

    return response.data.items
      .map((item) => ENTITLEMENT_MAP[item.entitlement_id])
      .filter(Boolean);
  } catch (error) {
    logger.error(
      `Failed to fetch active entitlements for UUID ${uuid}:`,
      error.message
    );
    return [];
  }
}

async function getSubscriptions(uuid) {
  try {
    const response = await axios.get(
      `https://api.revenuecat.com/v2/projects/625793d6/customers/${uuid}/subscriptions`,
      {
        headers: {
          Authorization: `Bearer ${config.RC_V2_KEY}`
        }
      }
    );

    // Transform the API response to match the Subscription interface
    return response.data.items.map((item) => ({
      auto_renewal_status: item.auto_renewal_status,
      current_period_ends_at: item.current_period_ends_at,
      current_period_starts_at: item.current_period_starts_at,
      customer_id: item.customer_id,
      entitlements: item.entitlements,
      ownership: item.ownership,
      product_id: item.product_id,
      pending_changes: item.pending_changes,
      pending_payment: item.pending_payment,
      status: item.status,
      store: item.store
    }));
  } catch (error) {
    logger.error(
      `Failed to fetch subscriptions for UUID ${uuid}:`,
      error.message
    );
    return [];
  }
}

async function getEntitlementsWithCache(uuid) {
  if (entitlementsCache.has(uuid)) {
    return entitlementsCache.get(uuid);
  }
  const data = await getActiveEntitlements(uuid);
  entitlementsCache.set(uuid, data);
  return data;
}

async function getSubscriptionsWithCache(uuid) {
  if (subscriptionsCache.has(uuid)) {
    return subscriptionsCache.get(uuid);
  }
  const data = await getSubscriptions(uuid);
  subscriptionsCache.set(uuid, data);
  return data;
}

function getMembershipStatusWithCache(uuid, subscriptions) {
  if (membershipStatusCache.has(uuid)) {
    return membershipStatusCache.get(uuid);
  }
  const status = getMembershipStatusV2(subscriptions);
  membershipStatusCache.set(uuid, status);
  return status;
}

export async function buildBrazeAttributes(userMap, uuid) {
  const [activeEntitlements, subscriptions] = await Promise.all([
    getEntitlementsWithCache(uuid),
    getSubscriptionsWithCache(uuid)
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

function isVideoOrAudioCourse(subscription) {
  return subscription.entitlements.items
    .map((item) => item.lookup_key)
    .some((key) => ENTITLEMENTS_TO_SKIP.has(key));
}

export function getMembershipStatusV2(subscriptions) {
  if (subscriptions.length === 0) {
    return MembershipStatus.NONE;
  }

  const filteredSubs = subscriptions
    .filter((sub) => !isVideoOrAudioCourse(sub))
    .sort((a, b) => b.current_period_ends_at - a.current_period_ends_at);

  if (filteredSubs.length === 0) {
    return MembershipStatus.EXPIRED;
  }

  const activeSubs = filteredSubs.filter((sub) =>
    STATUSES_WITH_USER_ACCESS.includes(sub.status)
  );

  if (activeSubs.length === 0) {
    const latestExpired = filteredSubs[0];
    return latestExpired.store === 'promotional'
      ? MembershipStatus.EXPIRED_PROMOTIONAL
      : MembershipStatus.EXPIRED;
  }

  const latestActiveSub = filteredSubs[0];

  switch (latestActiveSub.status) {
    case 'active':
      return latestActiveSub.auto_renewal_status === 'will_not_renew'
        ? MembershipStatus.CANCELLED
        : MembershipStatus.ACTIVE;
    case 'trialing':
      return latestActiveSub.auto_renewal_status === 'will_not_renew'
        ? MembershipStatus.CANCELLED_TRIAL
        : MembershipStatus.TRIAL;
    case 'is_grace_period':
      return latestActiveSub.auto_renewal_status === 'will_not_renew'
        ? MembershipStatus.GRACE_PERIOD_TRIAL
        : MembershipStatus.GRACE_PERIOD;
    case 'in_billing_retry':
      return MembershipStatus.PAUSED;
    default:
      return MembershipStatus.UNKNOWN;
  }
}

export function analyzeSubscriptionHistory(transactions, uuid) {
  const sortedTransactions = transactions.sort(
    (a, b) =>
      new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime()
  );

  const purchaseEvents = [];
  const customEvents = [];

  for (const transaction of sortedTransactions) {
    const eventType = determineEventType(transaction, sortedTransactions);
    const eventTime = new Date(transaction.purchaseDate).toISOString();

    if (
      eventType === PurchaseEventType.INITIAL_PURCHASE ||
      eventType === PurchaseEventType.RENEWAL ||
      eventType === PurchaseEventType.TRIAL_COMPLETED ||
      eventType === PurchaseEventType.NON_SUBSCRIPTION_PURCHASE
    ) {
      purchaseEvents.push({
        external_id: uuid,
        app_id: config.BRAZE_APPLE_APP_ID,
        product_id: transaction.productId,
        currency: transaction.currency || 'USD',
        price: transaction.price / 1000 || 0,
        time: eventTime,
        properties: {
          original_transaction_id: transaction.originalTransactionId,
          period_type: transaction.offerType === 1 ? 'TRIAL' : 'NORMAL',
          price_in_purchased_currency: transaction.price / 1000 || 0,
          store: 'APP_STORE',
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
        original_transaction_id: transaction.originalTransactionId,
        period_type: transaction.offerType === 1 ? 'TRIAL' : 'NORMAL',
        price: transaction.price / 1000 || 0,
        price_in_purchased_currency: transaction.price / 1000 || 0,
        store: 'APP_STORE',
        transaction_id: transaction.transactionId,
        type: eventType,
        currency: transaction.currency || 'USD',
        environment: 'PRODUCTION',
        event_timestamp_ms: eventTime,
        expiration_at_ms: transaction.expiresDate
          ? new Date(transaction.expiresDate).getTime()
          : null,
        purchased_at_ms: new Date(transaction.purchaseDate).getTime(),
        product_id: transaction.productId
      }
    });

    console.log(
      eventType,
      eventTime,
      transaction.productId,
      transaction.originalTransactionId
    );
  }

  console.log('\nBraze Events Summary');
  console.log('===================');
  console.log(`UUID: ${uuid}`)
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
