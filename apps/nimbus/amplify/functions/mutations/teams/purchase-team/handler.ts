import { getUserAttributes } from '../../../utils/cognito';
import { env } from '$amplify/env/purchase-team';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { stripeClient } from '../../../utils/stripe';
import { AppSyncIdentityCognito } from 'aws-lambda';
import { assertAuthValidation } from '../../../utils/validations';
import type { Schema } from '../../../../data/resource';
import { createTeam } from './graphql/graphql-mutations';

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

const logger = new Logger({
  serviceName: 'CreateTeamSubscription',
  logLevel: env.LOG_LEVEL as LogLevel
});

export async function createTeamSubscription(
  username: string,
  priceId: string,
  seatCount: number
) {
  logger.debug('Starting createTeamSubscription', {
    username,
    priceId,
    seatCount
  });

  const userAttributes = await getUserAttributes({ userPoolId, username });
  logger.debug('Retrieved user attributes', { userAttributes });

  const { 'custom:stripe_customer_id': stripeCustomerId } = userAttributes;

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
    // Create the subscription in Stripe
    const stripe = await stripeClient();
    const subscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      automatic_tax: {
        enabled: true
      },
      items: [
        {
          price: priceId,
          quantity: seatCount
        }
      ]
    });

    logger.debug('Subscription created', {
      subscriptionId: subscription.id,
      status: subscription.status
    });

    // Validate subscription status
    if (subscription.status !== 'active') {
      logger.error('Invalid subscription status', {
        status: subscription.status
      });
      throw new Error(`Invalid subscription status: ${subscription.status}`);
    }

    logger.debug('Subscription validated and active');
    return subscription;
  } catch (error: any) {
    logger.error(`Stripe error: ${error.message}`, { error });
    throw error;
  }
}

export type PurchaseTeamInput = {
  priceId: string;
  totalSeats: number;
};

export const handler: Schema['purchaseTeam']['functionHandler'] = async (
  event
) => {
  assertAuthValidation(event);

  const username = (event.identity as AppSyncIdentityCognito).username;
  const owner = (event.identity as AppSyncIdentityCognito).sub;
  const { totalSeats, priceId } = event.arguments;

  const subscription = await createTeamSubscription(
    username,
    priceId,
    totalSeats
  );

  const subscriptionItemId = subscription.items.data.at(0)?.id;

  const team = await createTeam(
    {
      stripePriceId: priceId,
      totalSeats: totalSeats,
      usedSeats: 0,
      subscriptionId: subscription.id,
      subscriptionItemId,
      owner
    },
    logger
  );

  return team;
};
