import { defineFunction } from '@aws-amplify/backend';

export const applePaymentApiHandler = defineFunction({
  name: 'applePaymentApiHandler',
  entry: './handler.ts'
});
