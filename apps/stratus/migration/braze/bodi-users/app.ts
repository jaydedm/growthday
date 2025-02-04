import {
  getFailureWriter,
  getProcessedWriter,
  getSuccessWriter,
  initializeProcessedUsers
} from './utils/csv-utils';
import { readUsersCsv } from './utils/csv-utils';
import { BodiConfig, PartnerSyncEvent } from './types';
import { writeLog, writeProcessed, writeProcessing } from '../../common/logger';
import axios from 'axios';
import { configProd } from './config';

const INPUT_FILE = 'data/bodi-users.csv';

// Configuration and Constants
// const config: BodiConfig = configDev;
const config: BodiConfig = configProd;

let successWriter;
let failureWriter;
let processedWriter;

const processSingleUser = async (
  partnerSyncEvent: PartnerSyncEvent,
  processedMap: Map<string, string>,
  config: BodiConfig,
  index: number,
  totalCount: number
) => {
  const uuid = partnerSyncEvent.userUuid;
  const email = partnerSyncEvent.userProfile.email;

  if (processedMap.has(email)) {
    writeLog(`User ${email} already processed, skipping`);
    return { success: true };
  }

  writeProcessing(email);
  writeLog(JSON.stringify(partnerSyncEvent, null, 2));

  try {
    const url = `${config.RUDDER_HOST}/v1/webhook?writeKey=${config.RUDDER_BODI_KEY}`;
    const response = await axios.post<any>(url, partnerSyncEvent);

    console.log('RudderStack response:');
    console.log(JSON.stringify(response.data, null, 2));

    // Write all processed transactions to records
    await Promise.all([
      successWriter.writeRecords([{ email, uuid }]),
      processedWriter.writeRecords([
        { email, uuid, processedAt: new Date().toISOString() }
      ])
    ]);

    writeProcessed(index, totalCount, email);

    return { success: true };
  } catch (error: any) {
    console.error(`ERROR: ${error.message}`);

    await failureWriter.writeRecords([
      {
        uuid,
        email,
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
  config: BodiConfig,
  userMap: Map<string, PartnerSyncEvent>,
  processedMap: Map<string, string>
) => {
  const results: any[] = [];
  const entries: any[] = Array.from(userMap.values());

  for (let i = 0; i < entries.length; i++) {
    const batch = entries.slice(i, i + 1);
    const batchPromises = batch.map((userData) =>
      processSingleUser(userData, processedMap, config, i, entries.length)
    );

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
  }

  return results;
};

async function main() {
  try {
    const [userMap, processedMap] = await Promise.all([
      readUsersCsv(INPUT_FILE, config.UPDATE_ATTRIBUTES_IN_RC),
      initializeProcessedUsers()
    ]);

    // Init writers
    successWriter = await getSuccessWriter();
    failureWriter = await getFailureWriter();
    processedWriter = await getProcessedWriter();

    await processTransactions(config, userMap, processedMap);
  } catch (error: any) {
    console.error('Error during initialization:', error);
  }
}

// Start the process
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
