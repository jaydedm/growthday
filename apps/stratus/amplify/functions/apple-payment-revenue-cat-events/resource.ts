import { defineFunction } from '@aws-amplify/backend';

export const applePaymentRevenueCatHandler = defineFunction({
  name: 'applePaymentRevenueCatHandler',
  entry: './handler.ts'
});
