import {
  getFailureWriter,
  getProcessedWriter,
  getSuccessWriter,
  initializeProcessedUsers
} from './utils/csv-utils';
import { readUsersCsv } from './utils/csv-utils';
import { OneOffConfig, RcSyncUser } from './types';
import { writeLog, writeProcessed, writeProcessing } from './logger';
import { configProd } from './config';
import { grantEntitlement } from './utils/rc-utils';
import { CsvWriter } from 'csv-writer/src/lib/csv-writer';

const INPUT_FILE = 'data/place-users.csv';

const PLACE_LEVELS = ['ALL_ACCESS', 'MASTERY'];

// Configuration and Constants
const config: OneOffConfig = configProd;

let successWriter: CsvWriter<any>;
let failureWriter: CsvWriter<any>;
let processedWriter: CsvWriter<any>;

const processSingleUser = async (
  rcSyncUser: RcSyncUser,
  processedMap: Map<string, string>,
  config: OneOffConfig,
  index: number,
  totalCount: number
) => {
  const { email, level, subscriptionExpiry, userUuid } = rcSyncUser;

  if (processedMap.has(email)) {
    writeLog(`User ${email} already processed, skipping`);
    return { success: true };
  }

  writeProcessing(email);
  writeLog(JSON.stringify(rcSyncUser, null, 2));

  if (!PLACE_LEVELS.includes(level)) {
    throw new Error(`User ${email} has level ${level}`);
  }

  const entitlement = level === 'ALL_ACCESS' ? '01_MASTERY' : '01_PRO';

  const endTime =
    subscriptionExpiry === 0 ? config.EXPIRY_ONE_YEAR : subscriptionExpiry;

  try {
    await grantEntitlement(userUuid, entitlement, { endTime }, config);

    writeProcessed(index, totalCount, email);

    // Write all processed transactions to records
    await Promise.all([
      successWriter.writeRecords([{ email, userUuid }]),
      processedWriter.writeRecords([
        { email, userUuid, processedAt: new Date().toISOString() }
      ])
    ]);

    return { success: true };
  } catch (error: any) {
    console.error(`ERROR: ${error.message}`);

    await failureWriter.writeRecords([
      {
        uuid: userUuid,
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

const processRows = async (
  config: OneOffConfig,
  userMap: Map<string, RcSyncUser>,
  processedMap: Map<string, string>
) => {
  const results: any[] = [];
  const entries: any[] = Array.from(userMap.values());

  for (let i = 0; i < entries.length; i++) {
    const result = await processSingleUser(
      entries[i],
      processedMap,
      config,
      i,
      entries.length
    );

    results.push(result);
  }

  return results;
};

async function main() {
  try {
    const [userMap, processedMap] = await Promise.all([
      readUsersCsv(INPUT_FILE),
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
