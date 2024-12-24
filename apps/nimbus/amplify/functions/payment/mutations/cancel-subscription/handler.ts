import { env } from '$amplify/env/cancel-subscription';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import Stripe from 'stripe';
import { getSubscriptionSchedule } from '../../../utils/stripe-api';

// Initialize logger with service name and log level from environment variables
const logger = new Logger({
  serviceName: 'CancelSubscriptionHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

// Retrieve user pool ID from environment variables
const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

/**
 * Interface representing user information required for subscription cancellation.
 */
interface UserInfo {
  stripeCustomerId: string;
}

/**
 * Interface representing the result of the subscription cancellation operation.
 */
interface CancelResult {
  success: boolean;
  message: string;
}

/**
 * Handler function for cancelling a subscription.
 *
 * @param event - The event object containing subscription cancellation details.
 * @returns A promise that resolves to the result of the cancellation operation.
 * @throws An error if the cancellation fails.
 */
export const handler: Schema['cancelSubscription']['functionHandler'] = async (
  event
) => {
  logger.info('cancelSubscription handler started');

  try {
    // Validate authentication and authorization
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;
    const { subscriptionId } = event.arguments;

    // Fetch user information from attributes
    const userInfo = await getUserInfo(username);
    const stripe = await stripeClient();

    // Cancel the subscription and return the result
    return await cancelSubscription(stripe, userInfo, subscriptionId);
  } catch (error) {
    // Log and throw any errors encountered during the handler execution
    logger.error('Error in cancelSubscription handler', { error });
    throw error;
  }
};

/**
 * Fetches user information from the user attributes.
 *
 * @param username - The username of the user whose attributes are to be fetched.
 * @returns A promise that resolves to the user information including Stripe customer ID.
 * @throws An error if the Stripe customer ID is not found.
 */
async function getUserInfo(username: string): Promise<UserInfo> {
  logger.debug('Fetching user attributes', { username, userPoolId });

  // Retrieve user attributes from Cognito
  const userAttributes = await getUserAttributes({ userPoolId, username });
  const { 'custom:stripe_customer_id': stripeCustomerId } = userAttributes;

  // Check if Stripe customer ID is available
  if (!stripeCustomerId) {
    logger.error('Stripe customer ID not found');
    throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
  }

  return { stripeCustomerId };
}

/**
 * Cancels a subscription in Stripe.
 *
 * @param stripe - The Stripe client instance used to interact with Stripe API.
 * @param userInfo - The user information including Stripe customer ID.
 * @param subscriptionId - The ID of the subscription to be cancelled.
 * @returns A promise that resolves to the result of the cancellation operation.
 * @throws An error if the subscription does not belong to the user or cancellation fails.
 */
async function cancelSubscription(
  stripe: Stripe,
  userInfo: UserInfo,
  subscriptionId: string
): Promise<CancelResult> {
  try {
    // Retrieve subscription details from Stripe
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    // Validate if the subscription belongs to the user
    if (subscription.customer !== userInfo.stripeCustomerId) {
      logger.error('Error subscription belongs to another user', {
        subscriptionId: subscriptionId,
        customerId: userInfo.stripeCustomerId
      });
      throw new Error('SUBSCRIPTION_DOES_NOT_EXISTS');
    }

    // Check if the subscription is already cancelled
    if (subscription.status === 'canceled') {
      logger.info('Subscription already cancelled', {
        subscriptionId: subscriptionId
      });
      return {
        success: true,
        message: 'SUBSCRIPTION_ALREADY_CANCELLED'
      };
    }

    const successResult: CancelResult = {
      success: true,
      message: 'SUBSCRIPTION_CANCELLED_SUCCESSFULLY'
    };

    // If the subscription is in trial, cancel immediately
    if (subscription.status === 'trialing') {
      logger.debug('Cancelling trial subscription', {
        subscriptionId: subscription.id
      });

      const updatedSubscription =
        await stripe.subscriptions.cancel(subscriptionId);

      logger.info('Trial subscription cancelled successfully', {
        subscriptionId: updatedSubscription.id,
        status: updatedSubscription.status
      });

      return successResult;
    }

    // Check and handle existing subscription schedule
    if (subscription.schedule) {
      logger.debug('Subscription has an active schedule, retrieving details', {
        subscriptionId: subscription.id,
        scheduleId: subscription.schedule
      });

      const { schedule, phase } = await getSubscriptionSchedule({
        id: subscription.schedule as string
      });

      if (!schedule || !phase) {
        logger.error('Failed to retrieve subscription schedule', {
          subscriptionId: subscription.id
        });
        throw Error('STRIPE_SUBSCRIPTION_SCHEDULE_NOT_FOUND');
      }

      // End schedule at period end instead of immediate cancellation
      logger.debug('Updating subscription schedule to end at period end', {
        subscriptionId: subscription.id,
        scheduleId: schedule.id
      });

      // Update schedule to end at current phase
      await stripe.subscriptionSchedules.update(schedule.id, {
        end_behavior: 'cancel',
        phases: [
          {
            ...phase,
            iterations: 1
          }
        ]
      });

      logger.info('Subscription schedule cancelled successfully', {
        subscriptionId: subscription.id,
        scheduleId: schedule.id
      });

      return successResult;
    }

    logger.debug('Scheduling end-of-period cancellation', {
      subscriptionId: subscription.id
    });

    const updatedSubscription = await stripe.subscriptions.update(
      subscription.id,
      {
        cancel_at_period_end: true
      }
    );

    logger.info('Subscription scheduled for end-of-period cancellation', {
      subscriptionId: updatedSubscription.id,
      status: updatedSubscription.status,
      cancelAt: updatedSubscription.cancel_at
    });

    return successResult;
  } catch (error) {
    // Log and throw an error if subscription cancellation fails
    logger.error('Error cancelling subscription in Stripe', {
      error,
      subscriptionId: subscriptionId
    });
    throw new Error('SUBSCRIPTION_CANCELLATION_FAILED');
  }
}
