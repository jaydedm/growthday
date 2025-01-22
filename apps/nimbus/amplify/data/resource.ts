import { type ClientSchema, a, defineData } from '@aws-amplify/backend';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Backend } from '../backend';
import { bodiEventHandler } from '../events/functions/bodi-events/resource';
import { revenueCatToBrazeHandler } from '../events/functions/revenue-cat-braze-events/resource';
import { stripeWebhookHandler } from '../events/functions/stripe-webhook-events/resource';
import { completeProfileHandler } from '../functions/auth/complete-profile/resource';
import { postSignupConfirmation } from '../functions/auth/post-signup-confirmation/resource';
import { postSignUpWorker } from '../functions/auth/post-signup-worker/resource';
import { preSignUp } from '../functions/auth/pre-sign-up/resource';
import { addMessageHandler } from '../functions/mutations/add-message/resource';
import { createGiftSubscriptionsHandler } from '../functions/mutations/create-gift-subscriptions/resource';
import { generateCourseCertificateHandler } from '../functions/mutations/generate-course-certificate/resource';
import { joinReferralProgramHandler } from '../functions/mutations/join-referral-program/resource';
import {
  joinMeetupHandler,
  onMeetupEndHandler,
  startMeetupHandler
} from '../functions/mutations/meetups/resource';
import { sendViewHeartbeatHandler } from '../functions/mutations/send-view-heartbeat.ts/resource';
import { cancelTeamMemberRenewals } from '../functions/mutations/teams/cancel-team-member-renewals/resource';
import { purchaseTeamSeatsHandler } from '../functions/mutations/teams/purchase-team-seats/resource';
import { purchaseTeamHandler } from '../functions/mutations/teams/purchase-team/resource';
import { updateReferralProfileHandler } from '../functions/mutations/update-referral-profile/resource';
import { addPaymentMethodHandler } from '../functions/payment/mutations/add-payment-method/resource';
import { cancelSubscriptionHandler } from '../functions/payment/mutations/cancel-subscription/resource';
import { processPurchaseHandler } from '../functions/payment/mutations/process-purchase/resource';
import { updatePaymentMethodHandler } from '../functions/payment/mutations/update-payment-method/resource';
import { getPaymentMethodHandler } from '../functions/payment/queries/get-payment-method/resource';
import { getStripeExternalSubscriptionsHandler } from '../functions/payment/queries/get-stripe-external-subscriptions/resource';
import { getStripeScheduledSubscriptionHandler } from '../functions/payment/queries/get-stripe-scheduled-subscription/resource';
import { getStripeSubscriptionsHandler } from '../functions/payment/queries/get-stripe-subscriptions/resource';
import { getStripeTransactionsHandler } from '../functions/payment/queries/get-stripe-transactions/resource';
import {
  getCommunityFeedHandler,
  hasNewFeedItems
} from '../functions/queries/community/resource';
import { getRecommendationsHandler } from '../functions/queries/get-recommendations/resource';
import { getReferralEarningsSummaryHandler } from '../functions/queries/get-referral-earnings-summary/resource';
import { getReferralProfileHandler } from '../functions/queries/get-referral-profile/resource';
import {
  certificateMigrationHandler,
  challengeNotesMigrationHandler,
  createElrondUserHandler,
  dailyLifeScoreMigrationHandler,
  deleteUserHandler,
  eventNoteMigrationHandler,
  growthCoinTransacionMigrationHandler,
  journalMigrationHandler,
  lessonNotesMigrationHandler,
  lookupUserHandler,
  monthlyLifeScoreMigrationHandler,
  noteMigrationHandler,
  thirdPartyMigrationHandler
} from '../mongo-data-sync/functions/resource';
import { dataSyncSqsHandler } from '../strapi-data-sync/functions/sqs/resource';
import { getResourceName } from '../utils/get-resource-name';
import { getParamStoreName } from '../utils/parameter-store';
import { assetSchema } from './schema/asset';
import { campaignSchema } from './schema/campaign';
import { cdnSchema } from './schema/cdn';
import { challengeProgressSchema } from './schema/challenge-progress';
import { chatSchema } from './schema/chat';
import { checklistSchema } from './schema/checklist';
import { cognitoUserSchema } from './schema/cognito-user';
import { commentSchema } from './schema/comment';
import { courseCertificateSchema } from './schema/course-certificate';
import { dashboardSchema } from './schema/dashboard';
import { delphiSchema } from './schema/delphi';
import { entitySchema } from './schema/entity';
import { giftSubscriptionSchema } from './schema/gift-subscriptions';
import { growthCoinTransactionSchema } from './schema/growth-coin-transaction';
import { journalSchema } from './schema/journal';
import { leaderboardSchema } from './schema/leaderboard';
import { lifescoreSchema } from './schema/lifescore';
import { meetupSchema } from './schema/meetup';
import { noteSchema } from './schema/note';
import { offeringSchema } from './schema/offering';
import { paymentSchema } from './schema/payment';
import { playbackMediaSchema } from './schema/playback-media';
import { recentlyPlayedSchema } from './schema/recently-played';
import { referralSchema } from './schema/referral';
import { socialProofSchema } from './schema/social-proof';
import { teamSchema } from './schema/team';
import { userSchema } from './schema/user';
import { userSubscriptionSchema } from './schema/user-subscription';
import { kajabiStripeWebhookHandler } from '../events/functions/kajabi-stripe-webhook-events/resource';
import { kajabiWebhookHandler } from '../events/functions/kajabi-webhook-events/resource';
import { meetupNotificationsHandler } from '../events/functions/meetup-notifications/resource';

const schema = a
  .schema({
    ...assetSchema,
    ...campaignSchema,
    ...cdnSchema,
    ...challengeProgressSchema,
    ...cognitoUserSchema,
    ...commentSchema,
    ...dashboardSchema,
    ...entitySchema,
    ...chatSchema,
    ...journalSchema,
    ...lifescoreSchema,
    ...noteSchema,
    ...playbackMediaSchema,
    ...recentlyPlayedSchema,
    ...checklistSchema,
    ...userSchema,
    ...socialProofSchema,
    ...growthCoinTransactionSchema,
    ...referralSchema,
    ...paymentSchema,
    ...leaderboardSchema,
    ...offeringSchema,
    ...meetupSchema,
    ...delphiSchema,
    ...giftSubscriptionSchema,
    ...teamSchema,
    ...courseCertificateSchema,
    ...userSubscriptionSchema
  })
  .authorization((allow) => [
    allow.resource(dataSyncSqsHandler),
    allow.resource(preSignUp),
    allow.resource(postSignUpWorker),
    allow.resource(completeProfileHandler),
    allow.resource(postSignupConfirmation),
    allow.resource(getRecommendationsHandler),
    allow.resource(getStripeSubscriptionsHandler),
    allow.resource(getStripeScheduledSubscriptionHandler),
    allow.resource(getStripeExternalSubscriptionsHandler),
    allow.resource(addMessageHandler),
    // Meetup mutations which need appsync access
    allow.resource(startMeetupHandler),
    allow.resource(joinMeetupHandler),
    allow.resource(onMeetupEndHandler),
    allow.resource(getCommunityFeedHandler),
    allow.resource(hasNewFeedItems),
    allow.resource(sendViewHeartbeatHandler),
    allow.resource(purchaseTeamHandler),
    allow.resource(cancelTeamMemberRenewals),
    allow.resource(purchaseTeamSeatsHandler),
    allow.resource(generateCourseCertificateHandler),
    // Event handlers
    allow.resource(bodiEventHandler),
    allow.resource(kajabiStripeWebhookHandler),
    allow.resource(kajabiWebhookHandler),
    allow.resource(meetupNotificationsHandler),
    allow.resource(revenueCatToBrazeHandler),
    allow.resource(stripeWebhookHandler),

    // Migration
    allow.resource(createElrondUserHandler),
    allow.resource(dailyLifeScoreMigrationHandler),
    allow.resource(monthlyLifeScoreMigrationHandler),
    allow.resource(noteMigrationHandler),
    allow.resource(lessonNotesMigrationHandler),
    allow.resource(challengeNotesMigrationHandler),
    allow.resource(eventNoteMigrationHandler),
    allow.resource(journalMigrationHandler),
    allow.resource(growthCoinTransacionMigrationHandler),
    allow.resource(certificateMigrationHandler),
    allow.resource(thirdPartyMigrationHandler),
    allow.resource(deleteUserHandler),
    allow.resource(lookupUserHandler),

    // Firstpromoter handlers
    allow.resource(getReferralProfileHandler),
    allow.resource(getReferralEarningsSummaryHandler),
    allow.resource(updateReferralProfileHandler),
    allow.resource(joinReferralProgramHandler),

    allow.resource(updatePaymentMethodHandler),
    allow.resource(addPaymentMethodHandler),
    allow.resource(getStripeTransactionsHandler),
    allow.resource(getPaymentMethodHandler),
    allow.resource(cancelSubscriptionHandler),
    allow.resource(processPurchaseHandler),

    // Gifting
    allow.resource(createGiftSubscriptionsHandler),
    allow.resource(stripeWebhookHandler)
  ]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  name: getResourceName('Data'),
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'apiKey',
    apiKeyAuthorizationMode: {
      expiresInDays: 30
    }
  }
});

/**
 * Adds table ARNs to Parameter Store.
 * @param {Backend} backend - The backend object.
 * @returns {void}
 */
export const addTablesToParameterStore = (backend: Backend): void => {
  addTableArnToPramStore(backend, 'Entity');
  addTableArnToPramStore(backend, 'DailyLifescore');
  addTableArnToPramStore(backend, 'UserProfile');
};

function addTableArnToPramStore(backend: Backend, tableName: string) {
  const table = backend.data.resources.tables[tableName];
  const stack = table.stack;

  // Define table ARN as SSM Parameter
  new ssm.StringParameter(stack, `${tableName}TableArn`, {
    parameterName: getParamStoreName('dynamo-table', tableName),
    simpleName: false,
    stringValue: table.tableArn,
    description: `${tableName} DynamoDB table ARN`,
    tier: ssm.ParameterTier.STANDARD
  });
}
