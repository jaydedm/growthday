import { defineBackend } from '@aws-amplify/backend';
import { storage } from './storage/resource';
import {
  configureRevenueCatBrazeEvents,
  revenueCatToBrazeHandler
} from './functions/revenue-cat-braze-events/resource';
import { PaymentConstruct } from './resources/payment-construct';
import { BrazeIntegrationConstruct } from './resources/braze-integration-construct';
import { applePaymentApiHandler } from './functions/apple-payment-api-events/resource';
import { applePaymentRevenueCatHandler } from './functions/apple-payment-revenue-cat-events/resource';
import { overrideParameterStorePermissions } from './resources/overrideParameterStorePermissions';
import { createRudderstackRole } from './resources/rudderstack-role';
import { addBaselineTags } from './utils/tags';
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
  applePaymentRevenueCatHandler,
  revenueCatToBrazeHandler
});

overrideParameterStorePermissions(
  backend.applePaymentApiHandler.resources.lambda,
  backend.applePaymentRevenueCatHandler.resources.lambda
);

export type Backend = typeof backend;

const brazeStack = backend.createStack('braze');
const partnerStack = backend.createStack('partner');
const paymentStack = backend.createStack('payment');

const paymentWebhook = new PaymentConstruct(paymentStack, 'PaymentWebhooks');

const brazeIntegrationConstruct = new BrazeIntegrationConstruct(brazeStack);

const partnerIntegrationConstruct = new PartnerIntegrationConstruct(
  partnerStack
);

// Create a shared RudderStack role
createRudderstackRole(backend.stack, [
  brazeIntegrationConstruct.revenueCatToBrazeBus,
  partnerIntegrationConstruct.partnerEventsBus,
  paymentWebhook.eventBus
]);

// Configure lambdas (in nimbus it's called override)
configureRevenueCatBrazeEvents(
  backend,
  brazeIntegrationConstruct.revenueCatToBrazeQueue
);

addBaselineTags(backend.revenueCatToBrazeHandler.resources.lambda);
