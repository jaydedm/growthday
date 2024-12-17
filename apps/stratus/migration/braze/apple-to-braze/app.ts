import {
  AppStoreServerAPIClient,
  Environment,
  GetTransactionHistoryVersion,
  Order
} from '@apple/app-store-server-library';
import { readFile } from '@apple/app-store-server-library/dist/tests/util.js';
import {
  getFailureWriter,
  getProcessedWriter,
  getSuccessWriter,
  initializeProcessedTransactions
} from './utils/csv-utils';
import { readUsersCsv } from './utils/csv-utils';
import {
  analyzeSubscriptionHistory,
  buildBrazeAttributes,
  sendToBraze
} from './braze';
import {
  AppleUser,
  AppleConfig,
  AppleTransaction,
  ProcessedTransaction
} from './types';
import { configDev, configProd } from './config';
import { writeLog, writeProcessed, writeProcessing } from './logger';

const INPUT_FILE = 'data/apple-users-01.csv';

//TODO: This must be in sync with LIVE lambda !!!
const DEC_10_2024_UTC = new Date('2024-12-10T19:33:51Z').getTime();

// Configuration and Constants
const config: AppleConfig = configProd;
const environment = Environment.PRODUCTION;

// Cache Maps
let processedTransactions: Map<string, string>;

let successWriter;
let failureWriter;
let processedWriter;

// Apple Client Setup
const encodedKey = readFile(config.APPLE_CERT_PATH);
const client = new AppStoreServerAPIClient(
  encodedKey,
  config.APPLE_KEY_ID,
  config.APPLE_ISSUER_ID,
  config.APPLE_BUNDLE_ID,
  environment
);

const processSingleTransaction = async (
  userMap: AppleUser,
  config: AppleConfig,
  index: number,
  totalCount: number
) => {
  const { transactionId, uuid, email } = userMap;

  writeProcessing(email);

  try {
    const response = await client.getTransactionHistory(
      transactionId,
      null,
      { sort: Order.ASCENDING },
      GetTransactionHistoryVersion.V2
    );

    // Track all processed transactions for this run
    const processedInThisRun: ProcessedTransaction[] = [];

    // Decode and filter transactions
    const validTransactions: AppleTransaction[] = [];

    for (const signedTransaction of response.signedTransactions ?? []) {
      const [, payload] = signedTransaction.split('.');
      let decodedTransaction: AppleTransaction;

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
        writeLog(
          `Transaction ${decodedTransaction.transactionId} already processed, skipping`
        );
        continue;
      }

      // Check transaction date
      const transactionDate = new Date(
        decodedTransaction.purchaseDate
      ).getTime();
      if (transactionDate >= DEC_10_2024_UTC) {
        writeLog(
          `Transaction ${decodedTransaction.transactionId} is after ${DEC_10_2024_UTC}, skipping`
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
      writeLog(
        `No valid unprocessed transactions found before cutoff date for transaction: ${transactionId}`
      );
      writeProcessed(index, totalCount, email);
      return { success: true, skipped: true };
    }

    const brazeEvents = await analyzeSubscriptionHistory(
      validTransactions,
      uuid,
      config
    );

    const brazeAttributes = await buildBrazeAttributes(
      userMap,
      uuid,
      validTransactions,
      config
    );

    const brazeTrackRequest = {
      attributes: [brazeAttributes],
      purchases: brazeEvents.purchases,
      events: brazeEvents.events
    };

    writeLog(`PAYLOAD: ${JSON.stringify(brazeTrackRequest)}`);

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

    writeProcessed(index, totalCount, email);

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

const processTransactions = async (
  config: AppleConfig,
  userMap: Map<string, AppleUser>
) => {
  const batchSize = 1;
  const results: any[] = [];
  const entries: any[] = Array.from(userMap.values());
  const totalBatches = Math.ceil(entries.length / batchSize);

  for (let i = 0; i < entries.length; i += batchSize) {
    const batch = entries.slice(i, i + batchSize);
    const batchPromises = batch.map((userData) =>
      processSingleTransaction(userData, config, i, entries.length)
    );

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    console.log(
      `Processed batch ${Math.floor(i / batchSize) + 1}/${totalBatches}"`
    );
  }

  return results;
};

async function main() {
  try {
    const [userMap, processed] = await Promise.all([
      readUsersCsv(INPUT_FILE),
      initializeProcessedTransactions()
    ]);

    // Make processedTransactions available to other functions
    processedTransactions = processed;

    // Init writers
    successWriter = await getSuccessWriter();
    failureWriter = await getFailureWriter();
    processedWriter = await getProcessedWriter();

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
