import { defineFunction } from '@aws-amplify/backend';

const environment = {
  LOG_LEVEL: 'INFO',
  POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
  STATE_MACHINE_ARN: '' // To be populated when state machine is created
};

export const createGiftSubscriptionsHandler = defineFunction({
  name: 'create-gift-subscriptions',
  entry: './handler.ts',
  environment
});
