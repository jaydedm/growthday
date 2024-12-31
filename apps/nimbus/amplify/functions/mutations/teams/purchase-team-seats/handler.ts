import { env } from '$amplify/env/purchase-team';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { Logger } from '@aws-lambda-powertools/logger';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { getExternalIdentifierQuery } from '../../../utils/external-identifiers';
import { stripeClient } from '../../../utils/stripe';
import { AppSyncIdentityCognito } from 'aws-lambda';
import { assertAuthValidation } from '../../../utils/validations';
import type { Schema } from '../../../../data/resource';
import {
  getTeam,
  type Team
} from '../../../invite-users/teams/handlers/graphql-queries';
import { updateTeam } from '../../../invite-users/teams/handlers/graphql-mutations';

const logger = new Logger({
  serviceName: 'PurchaseTeamSeats',
  logLevel: env.LOG_LEVEL as LogLevel
});

async function updateTeamSubscription(
  username: string,
  team: Team,
  newSeatCount: number
) {
  logger.debug('Fetching user attributes', { username });

  const externalIdentifiers = await getExternalIdentifierQuery(
    { owner: username, type: { eq: 'STRIPE_GROWTHDAYINC' } },
    logger
  );

  const stripeCustomerId = externalIdentifiers?.[0]?.externalIdentifier;

  if (!stripeCustomerId) {
    logger.error('Stripe customer ID not found');
    throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
  }

  // Validate subscription ID
  if (!team.subscriptionId) {
    throw new Error('Invalid subscription Id');
  }

  // Retrieve the subscription
  const stripe = await stripeClient();
  const subscription = await stripe.subscriptions.retrieve(team.subscriptionId);

  // Check if subscription is cancelled
  if (
    team.subscriptionState === 'CANCELED' ||
    subscription.status.toLowerCase() === 'canceled'
  ) {
    throw new Error('SUBSCRIPTION_CANCELLED');
  }

  // Update the subscription item
  await stripe.subscriptionItems.update(team.subscriptionItemId ?? '', {
    price: team.stripePriceId ?? undefined,
    quantity: newSeatCount,
    proration_behavior: 'always_invoice',
    payment_behavior: 'error_if_incomplete'
  });

  // Retrieve updated subscription
  const updatedSubscription = await stripe.subscriptions.retrieve(
    team.subscriptionId
  );

  // Validate active subscription
  if (subscription.status !== 'active') {
    throw new Error('SUBSCRIPTION_NOT_ACTIVE');
  }

  return updatedSubscription;
}

export type PurchaseTeamSeatsInput = {
  totalSeats: number;
  teamId: string;
};

export const handler: Schema['purchaseTeamSeats']['functionHandler'] = async (
  event
) => {
  assertAuthValidation(event);

  const { teamId, totalSeats } = event.arguments;

  const team = await getTeam({ id: teamId }, logger);
  const username = (event.identity as AppSyncIdentityCognito).username;

  await updateTeamSubscription(username, team, totalSeats);

  const updatedTeam = await updateTeam(
    {
      id: team.id,
      totalSeats,
      version: (team.version ?? 0) + 1
    },
    team.version ?? 1,
    logger
  );

  return updatedTeam;
};
