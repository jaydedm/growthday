import { defineFunction } from '@aws-amplify/backend';

export const addMessageHandler = defineFunction({
  name: 'add-message',
  entry: './handler.ts',
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`
  }
});
