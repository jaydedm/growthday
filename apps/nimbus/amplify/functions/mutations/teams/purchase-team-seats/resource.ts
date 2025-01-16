import { defineFunction } from '@aws-amplify/backend';

export const purchaseTeamSeatsHandler = defineFunction({
  name: 'purchase-team-seats',
  entry: './handler.ts',
  timeoutSeconds: 10,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
  }
});
