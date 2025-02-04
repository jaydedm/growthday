import {
  getFailureWriter,
  getProcessedWriter,
  getSuccessWriter,
  initializeProcessedUsers,
  readUsersCsv
} from '../../common/csv-utils';
import { writeLog, writeProcessing } from '../../common/logger';
import { configDev, configProd } from './config';
import { BrazeConfig, UserWithIds } from './types';
import { postCampaignTriggerToBraze } from '../../common/braze-client';
import { chunks } from '../../common/list-utils';

const LIMIT_USERS_PER_CALL = 20;

const INPUT_FILE = 'data/rsvp-users-all.csv';

// Configuration and Constants
// const config: BodiConfig = configDev;
const config: BrazeConfig = configProd;

let successWriter;
let failureWriter;
let processedWriter;

const processChunckOfUsers = async (
  userWithIds: UserWithIds[],
  processedMap: Map<string, string>,
  config: BrazeConfig
) => {
  const nonProcessed = userWithIds.filter((it) => {
    const isProcessed = processedMap.has(it.userUuid);
    if (isProcessed) {
      writeLog(`User UUID ${it.userUuid} already processed, skipping`);
      return false;
    }
    return true;
  });

  nonProcessed.forEach((it) => {
    writeProcessing(it.userUuid);
  });

  try {
    const response = await postCampaignTriggerToBraze(
      {
        campaign_id: config.CAMPAIGN_ID,
        recipients: nonProcessed.map((it) => ({
          external_user_id: it.userUuid,
          trigger_properties: {
            meetup_id: 'brendon-walkthrough-of-growth-day-update-7344',
            meetup_title: 'Brendon Walkthrough of GrowthDay update!'
          }
        }))
      },
      {
        brazeHost: config.BRAZE_HOST,
        brazeApiKey: config.BRAZE_API_KEY
      }
    );

    console.log('Braze response:');
    console.log(JSON.stringify(response.data, null, 2));

    for (let i = 0; i < nonProcessed.length; i++) {
      const userUuid = nonProcessed[i].userUuid;
      await Promise.all([
        successWriter.writeRecords([{ email: '', uuid: userUuid }]),
        processedWriter.writeRecords([
          { email: '', uuid: userUuid, processedAt: new Date().toISOString() }
        ])
      ]);
    }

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
  config: BrazeConfig,
  userMap: Map<string, UserWithIds>,
  processedMap: Map<string, string>
) => {
  const results: any[] = [];
  const entries: any[] = Array.from(userMap.values());
  // @ts-ignore
  const chunksUsers = [...chunks(entries, LIMIT_USERS_PER_CALL)];

  for (let i = 0; i < chunksUsers.length; i++) {
    writeLog(`Processing chunk ${i + 1}/${chunksUsers.length}`);

    const result = await processChunckOfUsers(
      chunksUsers[i],
      processedMap,
      config
    );

    writeLog(`Processed chunk ${i + 1}/${chunksUsers.length}`);

    results.push(result);
  }

  return results;
};

function parseCsv(row: any): UserWithIds {
  return {
    userId: row.id,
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
