import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Handler } from 'aws-lambda';
import { createUserAndGrantEntitlement } from '../../../utils/revenue-cat';
import { getTeam } from './graphql-queries';
import { stripeClient } from '../../../utils/stripe';

export type GrantEntitlementInput = {
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
  checkUserResult: {
    payload: {
      userExists: boolean;
      username?: string;
      customUuid: string;
    };
  };
  userResult?: {
    payload: {
      customUuid: string;
      sub: string | null | undefined;
    };
  };
  teamId: string;
  teamPriceId: string | null | undefined;
};

export type GrantEntitlementOutput = {
  success: boolean;
};

const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'grant-entitlement'
});

export const handler: Handler<
  GrantEntitlementInput,
  GrantEntitlementOutput
> = async (event, context) => {
  logger.addContext(context);
  logger.info('Received event', { event });

  const { userResult: createUserResult, checkUserResult, teamId, user } = event;

  const uuid =
    createUserResult?.payload.customUuid ?? checkUserResult.payload.customUuid;

  if (!uuid || !teamId) {
    logger.error('Missing customUuid or teamId', { uuid, teamId });
    throw new Error('Missing customUuid or teamId');
  }

  // Fetch team details
  const team = await getTeam({ id: teamId }, logger);
  if (!team || !team.subscriptionId) {
    logger.error('Team not found or missing subscription', { teamId });
    throw new Error(
      `Team not found or missing subscription for team ${teamId}`
    );
  }

  // Retrieve the subscription
  const stripe = await stripeClient();
  const subscription = await stripe.subscriptions.retrieve(team.subscriptionId);
  if (!subscription || !subscription.current_period_end) {
    logger.error('Invalid subscription data', {
      subscriptionId: team.subscriptionId
    });
    throw new Error(`Invalid subscription data for ${team.subscriptionId}`);
  }

  const expiryTime = subscription.current_period_end * 1000; // Convert to milliseconds

  try {
    await createUserAndGrantEntitlement(
      uuid,
      user.email,
      user.firstName + ' ' + user.lastName,
      '01_MASTERY',
      expiryTime
    );
    logger.info(`Granted entitlement to user ${uuid}`, {
      entitlement: '01_MASTERY'
    });
  } catch (error) {
    logger.error(`Failed to grant entitlement`, {
      error
    });
    throw error;
  }

  return { success: true };
};
