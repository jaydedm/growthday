import { defineBackend } from '@aws-amplify/backend';
import { Stack } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import { config as readEnv } from 'dotenv';
import { addBaselineTagsToFunctions } from './addBaselineTagsToLambdas';
import { addDeletionProtection } from './addDeletionProtection';
import { overrideAuthResources } from './auth/overrides';
import { auth } from './auth/resource';
import { createCdnApiDataSource } from './createCdnApiDataSource';
import { createOpenSearchResources } from './createOpenSearchResources';
import { addTablesToParameterStore, data } from './data/resource';
import { enabledXrayInLambdas } from './enabledXrayInLambdas';
import { enableProvisionedConcurrencyInLambdas } from './enableProvisionedConcurrencyInLambdas';
import {
  bodiEventHandler,
  configureBodiEventHandler
} from './events/functions/bodi-events/resource';
import {
  brazeEmailEventHandler,
  configureBrazeEmailEventWebhookHandler
} from './events/functions/braze-email-events/resource';
import {
  configureKajabiStripeWebhookHandler,
  kajabiStripeWebhookHandler
} from './events/functions/kajabi-stripe-webhook-events/resource';
import {
  configureKajabiWebhookHandler,
  kajabiWebhookHandler
} from './events/functions/kajabi-webhook-events/resource';
import {
  configureMeetupNotificationsHandler,
  meetupNotificationsHandler
} from './events/functions/meetup-notifications/resource';
import {
  configureRevenueCatBrazeEvents,
  revenueCatToBrazeHandler
} from './events/functions/revenue-cat-braze-events/resource';
import {
  configureStripeWebhookHandler,
  stripeWebhookHandler
} from './events/functions/stripe-webhook-events/resource';
import { BrazeEmailEventIntegrationConstruct } from './events/resources/braze-email-event-integration-constructs';
import { BrazeEventsConstruct } from './events/resources/braze-events-construct';
import { KajabiStripeWebhookConstruct } from './events/resources/kajabi-stripe-webhook-construct';
import { KajabiWebhookConstruct } from './events/resources/kajabi-webhook-construct';
import { PartnerEventsConstruct } from './events/resources/partner-events-construct';
import { createRudderstackRole } from './events/resources/rudderstack-role';
import { StripeWebhookConstruct } from './events/resources/stripe-webhook-construct';
import { createAuthChallengeHandler } from './functions/auth/create-auth-challenge/resource';
import { postAuthentication } from './functions/auth/post-authentication/resource';
import { postSignupConfirmation } from './functions/auth/post-signup-confirmation/resource';
import { overridePostSignUpWorker } from './functions/auth/post-signup-worker/overrides';
import { postSignUpWorker } from './functions/auth/post-signup-worker/resource';
import { preAuthentication } from './functions/auth/pre-authentication/resource';
import { overridePreSignUpResource } from './functions/auth/pre-sign-up/overrides';
import { preSignUp } from './functions/auth/pre-sign-up/resource';
import { userMigration } from './functions/auth/user-migration/resource';
import { createGiftSubscriptionWorkflow } from './functions/invite-users/gift-subscriptions/gift-subscription-workflow';
import { createTeamInviteWorkflow } from './functions/invite-users/teams/teams-invite-workflow';
import { addMessageHandler } from './functions/mutations/add-message/resource';
import { createGiftSubscriptionsHandler } from './functions/mutations/create-gift-subscriptions/resource';
import { generateCourseCertificateHandler } from './functions/mutations/generate-course-certificate/resource';
import { joinReferralProgramHandler } from './functions/mutations/join-referral-program/resource';
import {
  joinMeetupHandler,
  onMeetupEndHandler,
  startMeetupHandler
} from './functions/mutations/meetups/resource';
import { inviteTeamMembersHandler } from './functions/mutations/teams/invite-team-members/resource';
import { purchaseTeamSeatsHandler } from './functions/mutations/teams/purchase-team-seats/resource';
import { purchaseTeamHandler } from './functions/mutations/teams/purchase-team/resource';
import { updateReferralProfileHandler } from './functions/mutations/update-referral-profile/resource';
import { addPaymentMethodHandler } from './functions/payment/mutations/add-payment-method/resource';
import { cancelSubscriptionHandler } from './functions/payment/mutations/cancel-subscription/resource';
import { processPurchaseHandler } from './functions/payment/mutations/process-purchase/resource';
import { updatePaymentMethodHandler } from './functions/payment/mutations/update-payment-method/resource';
import { getEntitlementsHandler } from './functions/payment/queries/get-entitlements/resource';
import { getPaymentMethodHandler } from './functions/payment/queries/get-payment-method/resource';
import { getStripeExternalSubscriptionsHandler } from './functions/payment/queries/get-stripe-external-subscriptions/resource';
import { getStripePriceHandler } from './functions/payment/queries/get-stripe-price/resource';
import { getStripeScheduledSubscriptionHandler } from './functions/payment/queries/get-stripe-scheduled-subscription/resource';
import { getStripeSubscriptionProratedAmountHandler } from './functions/payment/queries/get-stripe-subscription-prorated-amount/resource';
import { getStripeSubscriptionsHandler } from './functions/payment/queries/get-stripe-subscriptions/resource';
import { getStripeTransactionsHandler } from './functions/payment/queries/get-stripe-transactions/resource';
import { getCommunityFeedHandler } from './functions/queries/community/resource';
import {
  getDelphiJWTHandler,
  overrideGetDelphiJWTHander
} from './functions/queries/get-delphi-jwt/resource';
import {
  getRecommendationsHandler,
  overrideGetRecommendationsHandler
} from './functions/queries/get-recommendations/resource';
import { getReferralEarningsSummaryHandler } from './functions/queries/get-referral-earnings-summary/resource';
import { getReferralProfileHandler } from './functions/queries/get-referral-profile/resource';
import { createSocialProofStreamingResources } from './functions/social-proof/create-social-proof-streaming-resources';
import { createStreaksResources } from './functions/streaks/create-streaks-resources';
import {
  certificateMigrationHandler,
  challengeNotesMigrationHandler,
  createElrondUserHandler,
  createUsersCsvHandler,
  dailyLifeScoreMigrationHandler,
  eventNoteMigrationHandler,
  growthCoinTransacionMigrationHandler,
  journalMigrationHandler,
  lessonNotesMigrationHandler,
  lookupUserHandler,
  monthlyLifeScoreMigrationHandler,
  noteMigrationHandler,
  thirdPartyMigrationHandler
} from './mongo-data-sync/functions/resource';
import { createMongoDataSync } from './mongo-data-sync/resource';
import { overrideStorageResources } from './storage/overrides';
import { storage } from './storage/resource';
import { overrideSqsHandlerResource } from './strapi-data-sync/functions/sqs/overrides';
import { dataSyncSqsHandler } from './strapi-data-sync/functions/sqs/resource';
import { StrapiDataSync } from './strapi-data-sync/resource';
import { grantGenerateCertificateLambdaInvoke } from './utils/certificate-generation';
import { overrideParameterStorePermissions } from './utils/override-parameter-store-permissions';

// Load .env file
readEnv();

/**
 * @see https://docs.amplify.aws/react/build-a-backend/ to add storage, functions, and more
 */
const backend = defineBackend({
  auth,
  data,
  storage,

  // auth triggers
  preSignUp,
  postSignUpWorker,
  preAuthentication,
  userMigration,
  postSignupConfirmation,
  createAuthChallengeHandler,
  postAuthentication,

  // strapi data sync handler
  dataSyncSqsHandler,

  // referral handlers
  joinReferralProgramHandler,
  updateReferralProfileHandler,
  getReferralEarningsSummaryHandler,
  getReferralProfileHandler,

  // payment handlers
  getPaymentMethodHandler,
  updatePaymentMethodHandler,
  addPaymentMethodHandler,
  cancelSubscriptionHandler,
  getEntitlementsHandler,
  getStripeTransactionsHandler,
  getStripeSubscriptionsHandler,
  getStripeScheduledSubscriptionHandler,
  getStripeExternalSubscriptionsHandler,
  getStripeSubscriptionProratedAmountHandler,
  getStripePriceHandler,
  processPurchaseHandler,

  // add message
  addMessageHandler,

  // recommendation handler
  getRecommendationsHandler,
  getCommunityFeedHandler,

  // Meetups handlers
  startMeetupHandler,
  joinMeetupHandler,
  onMeetupEndHandler,

  getDelphiJWTHandler,

  createGiftSubscriptionsHandler,

  // Teams
  purchaseTeamHandler,
  purchaseTeamSeatsHandler,
  inviteTeamMembersHandler,
  generateCourseCertificateHandler,

  // Event handlers
  bodiEventHandler,
  brazeEmailEventHandler,
  kajabiStripeWebhookHandler,
  kajabiWebhookHandler,
  meetupNotificationsHandler,
  revenueCatToBrazeHandler,
  stripeWebhookHandler,

  createElrondUserHandler,
  dailyLifeScoreMigrationHandler,
  monthlyLifeScoreMigrationHandler,
  growthCoinTransacionMigrationHandler,
  noteMigrationHandler,
  lessonNotesMigrationHandler,
  challengeNotesMigrationHandler,
  eventNoteMigrationHandler,
  journalMigrationHandler,
  certificateMigrationHandler,
  thirdPartyMigrationHandler,
  createUsersCsvHandler,
  lookupUserHandler
});

const s3PolicyStatement = new iam.PolicyStatement({
  actions: ['s3:PutObject'],
  resources: ['*'] // Wildcard for all objects
});
backend.createUsersCsvHandler.resources.lambda.addToRolePolicy(
  s3PolicyStatement
);

export type Backend = typeof backend;

createCdnApiDataSource(backend);
overrideAuthResources(backend);
overrideStorageResources(backend.storage.resources.cfnResources.cfnBucket);
overridePreSignUpResource(backend.preSignUp.resources.lambda);
overridePostSignUpWorker(backend);
overrideGetRecommendationsHandler(backend);
overrideGetDelphiJWTHander(backend);
grantGenerateCertificateLambdaInvoke(
  backend.generateCourseCertificateHandler.resources.lambda
);

const strapiDataSync = new StrapiDataSync(
  backend.createStack('StrapiDataSyncStack'),
  'StrapiDataSync'
);

createMongoDataSync(backend);

overrideSqsHandlerResource(
  backend.dataSyncSqsHandler.resources.lambda,
  strapiDataSync.sqsQueue
);

// added for debugging trace of appsyc latency
backend.data.resources.cfnResources.cfnGraphqlApi.xrayEnabled = true;

// Create lambdas that rely on dynamodb as event source
// Lambda needs the dynamodb resource to exist before creation
// and hence is created later via CDK
const socialProofLambdas = createSocialProofStreamingResources(backend);
createStreaksResources(backend);

createOpenSearchResources(backend);

// Share resources via Parameter Store
addTablesToParameterStore(backend);

// Events
const eventsStack = backend.createStack('events');
const brazeEventsConstruct = new BrazeEventsConstruct(eventsStack);
const partnerEventsConstruct = new PartnerEventsConstruct(eventsStack);
const stripeWebhookConstruct = new StripeWebhookConstruct(eventsStack);
const kajabiStripeWebhookConstruct = new KajabiStripeWebhookConstruct(
  eventsStack
);
const kajabiWebhookConstruct = new KajabiWebhookConstruct(eventsStack);
const brazeEmailEventsConstruct = new BrazeEmailEventIntegrationConstruct(
  eventsStack
);

configureBodiEventHandler(backend, partnerEventsConstruct);
configureBrazeEmailEventWebhookHandler(backend, brazeEmailEventsConstruct);
configureKajabiStripeWebhookHandler(backend, kajabiStripeWebhookConstruct);
configureKajabiWebhookHandler(backend, kajabiWebhookConstruct);
configureMeetupNotificationsHandler(backend);
configureRevenueCatBrazeEvents(
  backend,
  brazeEventsConstruct.revenueCatToBrazeQueue
);
configureStripeWebhookHandler(backend, stripeWebhookConstruct);

// Create a shared RudderStack role
createRudderstackRole(eventsStack, [
  brazeEventsConstruct.revenueCatToBrazeBus,
  partnerEventsConstruct.eventsBus,
  stripeWebhookConstruct.eventBus,
  brazeEmailEventsConstruct.eventBus,
  kajabiStripeWebhookConstruct.eventBus,
  kajabiWebhookConstruct.eventBus
]);

overrideParameterStorePermissions(
  backend.postSignupConfirmation.resources.lambda,
  backend.preSignUp.resources.lambda,
  backend.postSignUpWorker.resources.lambda,
  backend.preAuthentication.resources.lambda,
  backend.createAuthChallengeHandler.resources.lambda,
  backend.userMigration.resources.lambda,
  backend.dataSyncSqsHandler.resources.lambda,
  backend.joinReferralProgramHandler.resources.lambda,
  backend.updateReferralProfileHandler.resources.lambda,
  backend.getReferralEarningsSummaryHandler.resources.lambda,
  backend.getReferralProfileHandler.resources.lambda,
  backend.getPaymentMethodHandler.resources.lambda,
  backend.updatePaymentMethodHandler.resources.lambda,
  backend.addPaymentMethodHandler.resources.lambda,
  backend.cancelSubscriptionHandler.resources.lambda,
  backend.getEntitlementsHandler.resources.lambda,
  backend.getStripeTransactionsHandler.resources.lambda,
  backend.getStripeSubscriptionsHandler.resources.lambda,
  backend.getStripeScheduledSubscriptionHandler.resources.lambda,
  backend.getStripeExternalSubscriptionsHandler.resources.lambda,
  backend.getStripeSubscriptionProratedAmountHandler.resources.lambda,
  backend.getStripePriceHandler.resources.lambda,
  backend.startMeetupHandler.resources.lambda,
  backend.joinMeetupHandler.resources.lambda,
  socialProofLambdas.viewSessionWatchdogHandler.handler,
  backend.getRecommendationsHandler.resources.lambda,
  backend.processPurchaseHandler.resources.lambda,
  backend.purchaseTeamHandler.resources.lambda,
  backend.purchaseTeamSeatsHandler.resources.lambda,
  backend.bodiEventHandler.resources.lambda,
  backend.revenueCatToBrazeHandler.resources.lambda,
  backend.stripeWebhookHandler.resources.lambda,
  backend.createElrondUserHandler.resources.lambda,
  backend.thirdPartyMigrationHandler.resources.lambda,
  backend.createUsersCsvHandler.resources.lambda,
  backend.stripeWebhookHandler.resources.lambda,
  backend.kajabiStripeWebhookHandler.resources.lambda,
  backend.kajabiWebhookHandler.resources.lambda
);

// CI env var is only set in pipeline
/// doing this so we can still delete sandboxes
if (process.env.CI) {
  addDeletionProtection(backend);
}

Stack.of(backend.data).tags.setTag('billing', 'GrowthDay 3.0');
Stack.of(strapiDataSync).tags.setTag('billing', 'GrowthDay 3.0');
// Amplify doesn't seem to provide a way to access the Function
// nested stack that creates all these lambdas
// so the tags have to be added similar to the auth and storage resources
addBaselineTagsToFunctions(
  backend.preSignUp.resources.lambda,
  backend.postSignUpWorker.resources.lambda,
  backend.preAuthentication.resources.lambda,
  backend.userMigration.resources.lambda,
  backend.dataSyncSqsHandler.resources.lambda,
  backend.joinReferralProgramHandler.resources.lambda,
  backend.updateReferralProfileHandler.resources.lambda,
  backend.getReferralEarningsSummaryHandler.resources.lambda,
  backend.getReferralProfileHandler.resources.lambda,
  backend.getPaymentMethodHandler.resources.lambda,
  backend.updatePaymentMethodHandler.resources.lambda,
  backend.addPaymentMethodHandler.resources.lambda,
  backend.cancelSubscriptionHandler.resources.lambda,
  backend.getEntitlementsHandler.resources.lambda,
  backend.getStripeTransactionsHandler.resources.lambda,
  backend.getStripeSubscriptionsHandler.resources.lambda,
  backend.getStripeScheduledSubscriptionHandler.resources.lambda,
  backend.getStripeExternalSubscriptionsHandler.resources.lambda,
  backend.getStripeSubscriptionProratedAmountHandler.resources.lambda,
  backend.getStripePriceHandler.resources.lambda,
  backend.postSignupConfirmation.resources.lambda,
  backend.addMessageHandler.resources.lambda,
  backend.getRecommendationsHandler.resources.lambda,
  backend.processPurchaseHandler.resources.lambda,
  backend.generateCourseCertificateHandler.resources.lambda,
  backend.generateCourseCertificateHandler.resources.lambda,
  backend.kajabiStripeWebhookHandler.resources.lambda,
  backend.kajabiWebhookHandler.resources.lambda
);

enabledXrayInLambdas(
  backend.getPaymentMethodHandler,
  backend.updatePaymentMethodHandler,
  backend.addPaymentMethodHandler,
  backend.processPurchaseHandler,
  backend.getCommunityFeedHandler
);

// enableProvisionedConcurrencyInLambdas([
//   {
//     lambdaInstance: backend.processPurchaseHandler,
//     datasource:
//       backend.data.resources.cfnResources.cfnDataSources
//         .FnProcessPurchaseLambdaDataSource,
//     concurrency: 2
//   }
// ]);

createGiftSubscriptionWorkflow(backend);
createTeamInviteWorkflow(backend);
