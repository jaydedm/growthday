import { defineFunction } from '@aws-amplify/backend';

export const defineAuthChallengeHandler = defineFunction({
  name: 'define-auth-challenge',
  environment: {
    LOG_LEVEL: 'INFO'
  }
});
