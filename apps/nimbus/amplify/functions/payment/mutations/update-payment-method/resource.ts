import { defineFunction } from '@aws-amplify/backend';

export const updatePaymentMethodHandler = defineFunction({
  name: 'update-payment-method',
  entry: './handler.ts',
  timeoutSeconds: 30,
  memoryMB: 2048,
  environment: {
    LOG_LEVEL: 'INFO',
    POWERTOOLS_PARAMETERS_MAX_AGE: `${24 * 60 * 60}`, // 24 hours in seconds
    POWERTOOLS_PARAMETERS_SSM_DECRYPT: 'true'
  }
});
