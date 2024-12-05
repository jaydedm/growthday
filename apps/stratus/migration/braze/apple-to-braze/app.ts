import {
  AppStoreServerAPIClient,
  Environment
} from '@apple/app-store-server-library';
import { readFile } from '@apple/app-store-server-library/dist/tests/util.js';
import {
  failureWriter,
  initializeProcessedTransactions,
  processedWriter,
  successWriter
} from './utils/csv-utils';
import { readUsersCsv } from './utils/csv-utils';
import {
  analyzeSubscriptionHistory,
  buildBrazeAttributes,
  sendToBraze
} from './braze';

const INPUT_FILE = 'data/apple-users.csv';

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
const processedTransactions = new Map();

//TODO: This must be in sync with LIVE lambda !!!
const NOV_12_2024_UTC = new Date('2024-11-12T00:00:00Z').getTime();

// Apple Client Setup
const encodedKey = readFile(filePath);
const client = new AppStoreServerAPIClient(
  encodedKey,
  keyId,
  issuerId,
  bundleId,
  environment
);

const processSingleTransaction = async (userMap, config) => {
  const { transactionId, uuid } = userMap;

  try {
    const response = await client.getTransactionHistory(
      transactionId,
      null,
      {}
    );

    // Track all processed transactions for this run
    const processedInThisRun: any[] = [];

    // Decode and filter transactions
    const validTransactions: any[] = [];

    for (const signedTransaction of response.signedTransactions ?? []) {
      const [, payload] = signedTransaction.split('.');
      let decodedTransaction;

      try {
        decodedTransaction = JSON.parse(
          Buffer.from(payload, 'base64').toString()
        );
      } catch (error: any) {
        console.error(`Failed to decode transaction: ${error.message}`);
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

    const brazeEvents = analyzeSubscriptionHistory(
      validTransactions,
      uuid,
      config
    );

    const brazeAttributes = await buildBrazeAttributes(userMap, uuid, config);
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
  } catch (error: any) {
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
  const results: any[] = [];
  const entries: any[] = Array.from(userMap.values());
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

async function main() {
  try {
    const [userMap, processedTransactions] = await Promise.all([
      readUsersCsv(INPUT_FILE),
      initializeProcessedTransactions()
    ]);

    // Make processedTransactions available to other functions
    global.processedTransactions = processedTransactions;

    await processTransactions(config, userMap);
  } catch (error: any) {
    console.error('Error during initialization:', error);
  }
}

// Start the process
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
