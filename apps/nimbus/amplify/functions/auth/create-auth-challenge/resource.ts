import { defineFunction } from '@aws-amplify/backend';

export const createAuthChallengeHandler = defineFunction({
  name: 'create-auth-challenge',
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`,
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true',
    CAMPAIGN_ID: '804fb857-52ae-4202-88b4-5613fd76fc4e'
  }
});
