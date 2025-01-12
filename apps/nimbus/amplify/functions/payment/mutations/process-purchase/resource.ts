import { defineFunction } from '@aws-amplify/backend';

export const processPurchaseHandler = defineFunction({
  name: 'process-purchase',
  entry: './handler.ts',
  timeoutSeconds: 20,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
  }
});
