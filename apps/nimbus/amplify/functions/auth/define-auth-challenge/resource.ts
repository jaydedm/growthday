import { defineFunction } from '@aws-amplify/backend';

export const defineAuthChallengeHandler = defineFunction({
  name: 'define-auth-challenge',
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO'
  }
});
