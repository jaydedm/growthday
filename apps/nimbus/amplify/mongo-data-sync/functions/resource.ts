// List the functions that need to integrate with other parts of Nimbus (auth)

// We are setting the parameter string manually here (or during build time)
// so that we do not attempt to read from the parameter store during run time
// the conection limits for parameter store are reducing the ability to parallelize
// tasks.
// Value is also readable from SSM at
//       '{{resolve:ssm:/amplify/nimbus/function/prod/mongodb/connection-uri}}'
import { defineFunction } from '@aws-amplify/backend';
const TIMEOUT_SECS = 900;
//const DB_CONNECTION_URI =
//  'mongodb+srv://growthday-uat:bcmzy80HtQfaVrJE@growthday-uat.d1rg2.mongodb.net/growthday-datastore?retryWrites=true&w=majority';
//const JOURNAL_BUCKET_NAME = 'growth-day-journal-uat';
//const CDN_URL = 'https://d8q7dn1wreqc4.cloudfront.net';
//const BRAZE_API_KEY = 'e98da186-d2e5-41eb-b972-7c23e5abf205';

const DB_CONNECTION_URI =
  'mongodb+srv://growthday-prod:bcmzy80HtQfaVrJE@growthday-prod.vcpyf.mongodb.net/growthday-datastore?retryWrites=true&w=majority';
const JOURNAL_BUCKET_NAME = 'growth-day-journal-prod';
const CDN_URL = 'https://d2e4f6qtfbb8d8.cloudfront.net';
const BRAZE_API_KEY = '80f0e167-3aa2-42a2-b195-93cdbce7e24a';

export const createUsersCsvHandler = defineFunction({
  name: 'create-users-csv',
  entry: './create-users-csv.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DATABASE_NAME: 'GrowthDay',
    DB_CONNECTION_URI,
    CDN_URL,
    BRAZE_API_KEY,
    BATCH_START: '0',
    BATCH_SIZE: '10',
    UUID_FILTER: ''
  }
});

export const lookupUserHandler = defineFunction({
  name: 'lookup-user',
  entry: './lookup-user.ts',
  timeoutSeconds: TIMEOUT_SECS,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    CDN_URL
  }
});

export const createElrondUserHandler = defineFunction({
  name: 'create-elrond-user',
  entry: './create-elrond-user.ts',
  timeoutSeconds: TIMEOUT_SECS,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI,
    CDN_URL
  }
});

export const dailyLifeScoreMigrationHandler = defineFunction({
  name: 'daily-life-score-migration',
  entry: './daily-life-score-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const monthlyLifeScoreMigrationHandler = defineFunction({
  name: 'monthly-life-score-migration',
  entry: './monthly-life-score-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const growthCoinTransacionMigrationHandler = defineFunction({
  name: 'growth-coin-transaction-migration',
  entry: './growth-coin-transaction-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const noteMigrationHandler = defineFunction({
  name: 'note-migration',
  entry: './note-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const eventNoteMigrationHandler = defineFunction({
  name: 'event-notes-migration',
  entry: './event-notes-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const lessonNotesMigrationHandler = defineFunction({
  name: 'lesson-notes-migration',
  entry: './lesson-notes-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const challengeNotesMigrationHandler = defineFunction({
  name: 'challenge-notes-migration',
  entry: './challenge-notes-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'TIMEOUT_SECS',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const journalMigrationHandler = defineFunction({
  name: 'journal-migration',
  entry: './journal-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI,
    JOURNAL_BUCKET_NAME: JOURNAL_BUCKET_NAME,
    S3_BUCKET_NAME:
      '{{resolve:ssm:/amplify/nimbus/function/mongo-data-sync/s3-bucket-name}}'
  }
});

export const certificateMigrationHandler = defineFunction({
  name: 'certificate-migration',
  entry: './certificate-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    DB_CONNECTION_URI
  }
});

export const thirdPartyMigrationHandler = defineFunction({
  name: 'third-party-user-migration',
  entry: './third-party-user-migration.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    BRAZE_API_KEY
  }
});

export const deleteUserHandler = defineFunction({
  name: 'delete-user',
  entry: './delete-user.ts',
  timeoutSeconds: TIMEOUT_SECS,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'DEBUG'
  }
});
