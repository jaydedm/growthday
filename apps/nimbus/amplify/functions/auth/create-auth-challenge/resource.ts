import { defineFunction } from '@aws-amplify/backend';

export const createAuthChallengeHandler = defineFunction({
  name: 'create-auth-challenge',
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    STATSIG_SERVER_SECRET_KEY: process.env.STATSIG_SERVER_SECRET_KEY ?? '',
    ENVIRONMENT: process.env.ENVIRONMENT || 'prod'
  }
});
