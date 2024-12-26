import { defineAuth, secret } from '@aws-amplify/backend';
import { completeProfileHandler } from '../functions/auth/complete-profile/resource';
import { createAuthChallengeHandler } from '../functions/auth/create-auth-challenge/resource';
import { defineAuthChallengeHandler } from '../functions/auth/define-auth-challenge/resource';
import { postSignupConfirmation } from '../functions/auth/post-signup-confirmation/resource';
import { postSignUpWorker } from '../functions/auth/post-signup-worker/resource';
import { preAuthentication } from '../functions/auth/pre-authentication/resource';
import { preSignUp } from '../functions/auth/pre-signup/resource';
import { userMigration } from '../functions/auth/user-migration/resource';
import { verifyAuthChallengeHandler } from '../functions/auth/verify-auth-challenge/resource';
import { joinReferralProgramHandler } from '../functions/mutations/join-referral-program/resource';
import { updateReferralProfileHandler } from '../functions/mutations/update-referral-profile/resource';
import { addPaymentMethodHandler } from '../functions/payment/mutations/add-payment-method/resource';
import { cancelSubscriptionHandler } from '../functions/payment/mutations/cancel-subscription/resource';
import { purchaseOfferHandler } from '../functions/payment/mutations/purchase-offer/resource';
import { renewOfferHandler } from '../functions/payment/mutations/renew-offer/resource';
import { updatePaymentMethodHandler } from '../functions/payment/mutations/update-payment-method/resource';
import { updateSubscriptionHandler } from '../functions/payment/mutations/update-subscription/resource';
import { getEntitlementsHandler } from '../functions/payment/queries/get-entitlements/resource';
import { getPaymentMethodHandler } from '../functions/payment/queries/get-payment-method/resource';
import { getStripeExternalSubscriptionsHandler } from '../functions/payment/queries/get-stripe-external-subscriptions/resource';
import { getStripeScheduledSubscriptionHandler } from '../functions/payment/queries/get-stripe-scheduled-subscription/resource';
import { getStripeSubscriptionsHandler } from '../functions/payment/queries/get-stripe-subscriptions/resource';
import { getStripeTransactionsHandler } from '../functions/payment/queries/get-stripe-transactions/resource';
import { getCommunityFeedHandler } from '../functions/queries/community/resource';
import { getDelphiJWTHandler } from '../functions/queries/get-delphi-jwt/resource';
import { getRecommendationsHandler } from '../functions/queries/get-recommendations/resource';
import { getReferralEarningsSummaryHandler } from '../functions/queries/get-referral-earnings-summary/resource';
import { getReferralProfileHandler } from '../functions/queries/get-referral-profile/resource';
import {
  createElrondUserHandler,
  thirdPartyMigrationHandler
} from '../mongo-data-sync/functions/resource';
import { getResourceName } from '../utils/get-resource-name';
import { purchaseTeamHandler } from '../functions/mutations/teams/purchase-team/resource';
import { purchaseTeamSeatsHandler } from '../functions/mutations/teams/purchase-team-seats/resource';
import { stripeWebhookHandler } from '../events/functions/stripe-webhook-events/resource';
import { createGiftSubscriptionsHandler } from '../functions/mutations/create-gift-subscriptions/resource';
import { inviteTeamMembersHandler } from '../functions/mutations/teams/invite-team-members/resource';

const { APP_URL = 'http://localhost:3000' } = process.env;

const APP_SCHEME = 'growthday,growthday-elrond';

/**
 * Define and configure your auth resource
 * @see https://docs.amplify.aws/gen2/build-a-backend/auth
 */
export const auth = defineAuth({
  name: getResourceName('Auth'),
  loginWith: {
    email: true,
    externalProviders: {
      google: {
        clientId: secret('GOOGLE_CLIENT_ID'),
        clientSecret: secret('GOOGLE_CLIENT_SECRET'),
        scopes: ['openid', 'email', 'profile'],
        attributeMapping: {
          email: 'email',
          familyName: 'family_name',
          givenName: 'given_name',
          fullname: 'name',
          profilePicture: 'picture'
        }
      },
      facebook: {
        clientId: secret('FACEBOOK_CLIENT_ID'),
        clientSecret: secret('FACEBOOK_CLIENT_SECRET'),
        scopes: ['email', 'public_profile'],
        attributeMapping: {
          email: 'email',
          familyName: 'last_name',
          givenName: 'first_name',
          fullname: 'name',
          profilePicture: 'picture'
        }
      },
      signInWithApple: {
        clientId: secret('SIWA_CLIENT_ID'),
        teamId: secret('SIWA_TEAM_ID'),
        keyId: secret('SIWA_KEY_ID'),
        privateKey: secret('SIWA_PRIVATE_KEY'),
        scopes: ['email', 'name'],
        attributeMapping: {
          email: 'email',
          familyName: 'lastName',
          givenName: 'firstName',
          fullname: 'name',
          profilePicture: 'picture'
        }
      },
      callbackUrls: [
        ...APP_SCHEME.split(',').map((scheme) => `${scheme.trim()}://callback`),
        ...APP_URL.split(',').flatMap((domain) => [
          `${domain.trim()}/api/auth/callback/google`,
          `${domain.trim()}/api/auth/callback/facebook`,
          `${domain.trim()}/api/auth/callback/apple`
        ])
      ],
      logoutUrls: [
        ...APP_SCHEME.split(',').map((scheme) => `${scheme.trim()}://sign-out`),
        ...APP_URL.split(',').map((domain) => `${domain.trim()}/sign-out`)
      ],
      scopes: ['EMAIL', 'PHONE', 'PROFILE', 'COGNITO_ADMIN', 'OPENID']
    }
  },
  multifactor: {
    mode: 'OFF'
  },
  userAttributes: {
    address: {
      mutable: true,
      required: false
    },
    email: {
      mutable: true,
      required: true
    },
    familyName: {
      mutable: true,
      required: false
    },
    fullname: {
      mutable: true,
      required: false
    },
    givenName: {
      mutable: true,
      required: false
    },
    locale: {
      mutable: true,
      required: false
    },
    phoneNumber: {
      mutable: true,
      required: false
    },
    profilePicture: {
      mutable: true,
      required: false
    },
    timezone: {
      mutable: true,
      required: false
    }
  },
  groups: ['admin', 'content', 'dev'],
  triggers: {
    preSignUp,
    userMigration,
    postConfirmation: postSignupConfirmation,
    defineAuthChallenge: defineAuthChallengeHandler,
    createAuthChallenge: createAuthChallengeHandler,
    verifyAuthChallengeResponse: verifyAuthChallengeHandler,
    preAuthentication
  },
  access: (allow) => [
    allow
      .resource(completeProfileHandler)
      .to(['updateUserAttributes', 'managePasswordRecovery']),
    allow
      .resource(preSignUp)
      .to(['manageUsers', 'managePasswordRecovery', 'listUsers']),
    allow
      .resource(postSignUpWorker)
      .to(['manageUsers', 'managePasswordRecovery', 'listUsers']),
    allow
      .resource(preAuthentication)
      .to(['updateUserAttributes', 'manageUsers', 'managePasswordRecovery']),

    allow.resource(joinReferralProgramHandler).to(['manageUsers']),
    allow.resource(updateReferralProfileHandler).to(['manageUsers']),
    allow.resource(getReferralProfileHandler).to(['manageUsers']),
    allow.resource(getReferralEarningsSummaryHandler).to(['manageUsers']),
    allow
      .resource(addPaymentMethodHandler)
      .to(['updateUserAttributes', 'getUser']),
    allow
      .resource(updatePaymentMethodHandler)
      .to(['updateUserAttributes', 'getUser']),
    allow.resource(postSignupConfirmation).to(['updateUserAttributes']),
    allow.resource(getPaymentMethodHandler).to(['getUser']),
    allow.resource(cancelSubscriptionHandler).to(['getUser']),
    allow
      .resource(updateSubscriptionHandler)
      .to(['updateUserAttributes', 'getUser']),
    allow
      .resource(purchaseOfferHandler)
      .to(['updateUserAttributes', 'getUser']),
    allow.resource(getEntitlementsHandler).to(['getUser']),
    allow.resource(getStripeTransactionsHandler).to(['getUser']),
    allow.resource(getStripeSubscriptionsHandler).to(['getUser']),
    allow.resource(getStripeScheduledSubscriptionHandler).to(['getUser']),
    allow.resource(getStripeExternalSubscriptionsHandler).to(['getUser']),
    allow.resource(renewOfferHandler).to(['getUser']),
    allow.resource(getRecommendationsHandler).to(['getUser']),
    allow.resource(getDelphiJWTHandler).to(['getUser']),
    allow.resource(getCommunityFeedHandler).to(['getUser']),
    allow.resource(purchaseTeamHandler).to(['getUser']),
    allow.resource(purchaseTeamSeatsHandler).to(['getUser']),
    allow.resource(stripeWebhookHandler).to(['listUsers']),
    allow.resource(createGiftSubscriptionsHandler).to(['getUser']),
    allow.resource(inviteTeamMembersHandler).to(['getUser']),
    allow
      .resource(createElrondUserHandler)
      .to(['manageUsers', 'managePasswordRecovery', 'listUsers']),
    allow
      .resource(thirdPartyMigrationHandler)
      .to(['updateUserAttributes', 'getUser'])
  ]
});
