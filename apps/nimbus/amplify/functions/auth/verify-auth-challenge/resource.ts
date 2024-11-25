import { defineFunction } from '@aws-amplify/backend';

export const verifyAuthChallengeHandler = defineFunction({
  name: 'verify-auth-challenge',
  environment: {
    LOG_LEVEL: 'INFO'
  }
});
