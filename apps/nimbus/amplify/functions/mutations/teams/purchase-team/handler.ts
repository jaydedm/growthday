import Stripe from 'stripe';
import { v4 } from 'uuid';
import { getUserAttributes } from '../../../utils/cognito';
import { env } from '$amplify/env/purchase-team';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getExternalIdentifierQuery } from '../../../utils/external-identifiers';
import {
  stripeClient,
  StripeIntentType,
  StripeSubscriptionStatus
} from '../../../utils/stripe';
import { AppSyncIdentityCognito } from 'aws-lambda';
import { assertAuthValidation } from '../../../utils/validations';
import type { Schema } from '../../../../data/resource';
import { createTeam } from './graphql-mutations';

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

const logger = new Logger({
  serviceName: 'CreateTeamSubscription',
  logLevel: env.LOG_LEVEL as LogLevel
});

type VerifyPaymentIntentInput = {
  id: string;
  type: string;
};

async function verifyPaymentIntent(
  stripe: Stripe,
  request: VerifyPaymentIntentInput
) {
  try {
    if (request.type === StripeIntentType.PAYMENT_INTENT) {
      const paymentIntent = await stripe.paymentIntents.retrieve(request.id);
      if (paymentIntent.status !== 'succeeded') {
        throw new Error('PAYMENT_VERIFICATION_FAILED');
      }
    } else if (request.type === StripeIntentType.SETUP_INTENT) {
      const setupIntent = await stripe.setupIntents.retrieve(request.id);
      if (setupIntent.status !== 'succeeded') {
        throw new Error('SETUP_VERIFICATION_FAILED');
      }
    } else {
      throw new Error('INVALID_INTENT_TYPE');
    }
  } catch (error) {
    logger.error('Error verifying intent', { error, intentId: request.id });
    throw error;
  }
}

type CreateSubscriptionInput = {
  userAttributes: Record<string, string>;
  priceId: string;
  totalSeats: number;
  teamId: string;
  owner: string;
};

async function createSubscription(
  stripe: Stripe,
  {
    priceId,
    totalSeats,
    teamId,
    userAttributes,
    owner
  }: CreateSubscriptionInput
) {
  logger.debug('Starting createSubscription', {
    priceId,
    totalSeats,
    teamId,
    userAttributes,
    owner
  });

  const externalIdentifiers = await getExternalIdentifierQuery(
    { owner, type: { eq: 'STRIPE_GROWTHDAYINC' } },
    logger
  );

  const stripeCustomerId = externalIdentifiers?.[0]?.externalIdentifier;

  const { email, 'custom:uuid': buyerCustomUuid } = userAttributes;

  if (!stripeCustomerId) {
    logger.error('Stripe customer ID not found');
    throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
  }

  logger.debug('Stripe customer ID found', { stripeCustomerId });

  // Validate if a valid Stripe price ID is associated with the team
  if (!priceId) {
    logger.debug('Invalid stripe price Id', { priceId });
    throw new Error('Invalid stripe price Id');
  }

  try {
    logger.debug('Creating subscription in Stripe');
    const subscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      automatic_tax: {
        enabled: true
      },
      payment_behavior: 'allow_incomplete',
      payment_settings: {
        payment_method_types: ['card'],
        save_default_payment_method: 'on_subscription'
      },
      expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
      items: [
        {
          price: priceId,
          quantity: totalSeats
        }
      ],
      metadata: {
        user_uuid: buyerCustomUuid,
        team_id: teamId,
        team_owner_uuid: buyerCustomUuid,
        team_owner_email: email
      }
    });

    logger.debug('Subscription created', {
      subscriptionId: subscription.id,
      status: subscription.status
    });

    return subscription;
  } catch (error: any) {
    logger.error(`Stripe error: ${error.message}`, { error });
    throw error;
  }
}

function mapSubscriptionToIntent(subscription: Stripe.Subscription) {
  if (
    subscription.status !== StripeSubscriptionStatus.ACTIVE &&
    subscription.status !== StripeSubscriptionStatus.TRIALING
  ) {
    // Check if subscription requires SCA check
    if (subscription.pending_setup_intent) {
      const setupIntent =
        subscription.pending_setup_intent as Stripe.SetupIntent;

      return {
        stripeIntentId: setupIntent.id,
        stripeIntentType: StripeIntentType.SETUP_INTENT,
        stripeIntentClientSecret: setupIntent.client_secret
      };
    } else if (
      subscription.latest_invoice &&
      typeof subscription.latest_invoice !== 'string' &&
      subscription.latest_invoice.payment_intent &&
      typeof subscription.latest_invoice.payment_intent !== 'string'
    ) {
      const paymentIntent = subscription.latest_invoice
        .payment_intent as Stripe.PaymentIntent;

      return {
        stripeIntentId: paymentIntent.id,
        stripeIntentType: StripeIntentType.PAYMENT_INTENT,
        stripeIntentClientSecret: paymentIntent.client_secret
      };
    }
  }

  return null;
}

export const handler: Schema['purchaseTeam']['functionHandler'] = async (
  event
) => {
  assertAuthValidation(event);

  const username = (event.identity as AppSyncIdentityCognito).username;
  const owner = (event.identity as AppSyncIdentityCognito).sub;

  let {
    totalSeats,
    priceId,
    stripeIntentId,
    stripeIntentType,
    teamId,
    subscriptionId,
    subscriptionItemId
  } = event.arguments;

  logger.debug('Fetching user attributes', { username, userPoolId });

  const stripe = await stripeClient();

  // Retrieve user attributes from Cognito
  const userAttributes = await getUserAttributes({
    userPoolId,
    username
  });

  logger.debug('Retrieved user attributes', { userAttributes });

  // Check if subscription is already created and intent needs to be verified
  if (
    stripeIntentId &&
    stripeIntentType &&
    teamId &&
    subscriptionId &&
    subscriptionItemId
  ) {
    await verifyPaymentIntent(stripe, {
      id: stripeIntentId,
      type: stripeIntentType
    });
  } else {
    // If teamId is not coming from input, generate one
    if (!teamId) {
      teamId = v4();
    }

    const subscription = await createSubscription(stripe, {
      priceId,
      totalSeats,
      teamId,
      userAttributes,
      owner
    });

    subscriptionId = subscription.id;
    subscriptionItemId = subscription.items.data.at(0)?.id;

    const setupIntentResponse = mapSubscriptionToIntent(subscription);

    if (setupIntentResponse) {
      return {
        success: false,
        message: 'Require additional action',
        requiresAction: true,
        teamId,
        subscriptionId,
        subscriptionItemId,
        ...setupIntentResponse
      };
    }
  }

  await createTeam(
    {
      id: teamId,
      stripePriceId: priceId,
      totalSeats,
      usedSeats: 0,
      subscriptionId,
      subscriptionItemId,
      owner
    },
    logger
  );

  return {
    success: true,
    message: 'Teams subscription purchased successfully!',
    requiresAction: false
  };
};
