import { defineFunction } from '@aws-amplify/backend';

export const updateReferralProfileHandler = defineFunction({
  name: 'update-referral-profile',
  entry: './handler.ts',
  timeoutSeconds: 30,
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
  }
});
