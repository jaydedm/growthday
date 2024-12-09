import { defineBackend } from '@aws-amplify/backend';
import { storage } from './storage/resource';
import { PaymentConstruct } from './resources/payment-construct';
import { applePaymentApiHandler } from './functions/apple-payment-api-events/resource';
import { applePaymentRevenueCatHandler } from './functions/apple-payment-revenue-cat-events/resource';
import { overrideParameterStorePermissions } from './resources/overrideParameterStorePermissions';
import { createRudderstackRole } from './resources/rudderstack-role';
import { PartnerIntegrationConstruct } from './resources/partner-integration-construct';

/**
 * Creates the root stack for `stratus` app
 *
 * Naming:
 * Nested stacks in Amplify use short lowercase names, e.g. `storage`, `function`.
 * We use the same pattern for `todo`
 *
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  storage,

  // Lambdas
  applePaymentApiHandler,
  applePaymentRevenueCatHandler
});

overrideParameterStorePermissions(
  backend.applePaymentApiHandler.resources.lambda,
  backend.applePaymentRevenueCatHandler.resources.lambda
);

export type Backend = typeof backend;

const partnerStack = backend.createStack('partner');
const paymentStack = backend.createStack('payment');

const paymentWebhook = new PaymentConstruct(paymentStack, 'PaymentWebhooks');

const partnerIntegrationConstruct = new PartnerIntegrationConstruct(
  partnerStack
);

// Create a shared RudderStack role
createRudderstackRole(backend.stack, [
  partnerIntegrationConstruct.partnerEventsBus,
  paymentWebhook.eventBus
]);
