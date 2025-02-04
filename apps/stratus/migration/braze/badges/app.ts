import {
  getFailureWriter,
  getProcessedWriter,
  getSuccessWriter,
  initializeProcessedUsers,
  readUsersCsv
} from '../../common/csv-utils';
import { writeLog, writeProcessing } from '../../common/logger';
import { configDev, configProd } from './config';
import { BadgesConfig, UserWithIds } from './types';
import axios from 'axios';
import { faker } from '@faker-js/faker';

const INPUT_FILE = 'data/badges-users-ultra-all.csv';

// Configuration and Constants
// const config: BadgesConfig = configDev;
const config: BadgesConfig = configProd;

let successWriter;
let failureWriter;
let processedWriter;

const processUser = async (
  user: UserWithIds,
  processedMap: Map<string, string>,
  config: BadgesConfig
) => {
  const uuid = user.userUuid;
  const isProcessed = processedMap.has(uuid);
  if (isProcessed) {
    writeLog(`User UUID ${uuid} already processed, skipping`);
    return false;
  }

  writeProcessing(uuid);

  try {
    const now = new Date();
    const transactionId = faker.string.uuid();
    const badgeSyncEvent = {
      api_version: '1.0',
      event: {
        app_user_id: uuid,
        entitlement_ids: ['06_ULTRA'],
        environment: 'PRODUCTION',
        event_timestamp_ms: now.getTime(),
        id: transactionId,
        periodType: 'PROMOTIONAL',
        product_id: 'rc_promo_06_ULTRA_custom',
        purchased_at_ms: now.getTime(),
        store: 'PROMOTIONAL',
        transaction_id: transactionId,
        type: 'SYNC_BADGES'
      }
    };

    const url = `${config.RUDDER_HOST}/v1/webhook?writeKey=${config.RUDDER_RC_KEY}`;
    const response = await axios.post<any>(url, badgeSyncEvent);

    console.log('RudderStack response:');
    console.log(JSON.stringify(response.data, null, 2));

    await Promise.all([
      successWriter.writeRecords([{ email: '', uuid }]),
      processedWriter.writeRecords([
        { email: '', uuid, processedAt: new Date().toISOString() }
      ])
    ]);

    return { success: true };
  } catch (error: any) {
    console.error(`ERROR: ${error.message}`);

    return {
      success: false,
      error: error.message
    };
  }
};
const processRows = async (
  config: BadgesConfig,
  userMap: Map<string, UserWithIds>,
  processedMap: Map<string, string>
) => {
  const results: any[] = [];
  const entries: any[] = Array.from(userMap.values());

  for (let i = 0; i < entries.length; i++) {
    writeLog(`Processing user ${i + 1}`);

    const result = await processUser(entries[i], processedMap, config);

    writeLog(`Processed user ${i + 1}`);

    results.push(result);
  }

  return results;
};

function parseCsv(row: any): UserWithIds {
  return {
    userUuid: row.uuid
  };
}

async function main() {
  try {
    const [userMap, processedMap] = await Promise.all([
      readUsersCsv(INPUT_FILE, parseCsv),
      initializeProcessedUsers()
    ]);

    // Init writers
    successWriter = await getSuccessWriter();
    failureWriter = await getFailureWriter();
    processedWriter = await getProcessedWriter();

    await processRows(config, userMap, processedMap);
  } catch (error: any) {
    console.error('Error during initialization:', error);
  }
}

// Start the process
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
