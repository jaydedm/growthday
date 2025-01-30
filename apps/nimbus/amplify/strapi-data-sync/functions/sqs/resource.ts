import { defineFunction } from '@aws-amplify/backend';

export const dataSyncSqsHandler = defineFunction({
  name: 'data-sync-sqs',
  entry: './handler.ts',
  runtime: 20,
  timeoutSeconds: 120,
  environment: {
    LOG_LEVEL: 'INFO',
    APPSYNC_API_KEY: process.env.APPSYNC_API_KEY ?? ''
  }
});
