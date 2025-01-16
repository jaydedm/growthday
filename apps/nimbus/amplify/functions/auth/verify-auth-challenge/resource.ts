import { defineFunction } from '@aws-amplify/backend';

export const verifyAuthChallengeHandler = defineFunction({
  name: 'verify-auth-challenge',
  memoryMB: 1024,
  environment: {
    LOG_LEVEL: 'INFO'
  }
});
