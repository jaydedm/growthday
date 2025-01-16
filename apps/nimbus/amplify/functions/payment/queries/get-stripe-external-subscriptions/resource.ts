import { defineFunction } from '@aws-amplify/backend';

export const getStripeExternalSubscriptionsHandler = defineFunction({
  name: 'get-stripe-external-subscriptions',
  entry: './handler.ts',
  timeoutSeconds: 10,
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
  }
});
