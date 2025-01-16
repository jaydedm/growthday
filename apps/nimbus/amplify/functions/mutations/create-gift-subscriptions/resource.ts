import { defineFunction } from '@aws-amplify/backend';

// Environment variables set after deployment via custom resource
// Check amplify/functions/invite-users/gift-subscriptions/gift-subscription-workflow.ts
export const createGiftSubscriptionsHandler = defineFunction({
  name: 'create-gift-subscriptions',
  entry: './handler.ts',
  memoryMB: 1024
});
