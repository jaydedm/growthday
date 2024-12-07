import { Context, Handler } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';
import { checkKeycloakUserExists } from '../../../utils/keycloak';
import { stripeClient } from '../../../utils/stripe';

// Default log level if not set in environment variables
const LOG_LEVEL = process.env.LOG_LEVEL || 'INFO';

// Initialize logger with service name for better observability
const logger = new Logger({
  logLevel: LOG_LEVEL as LogLevel,
  serviceName: 'create-gift-subscription'
});

export interface Recipient {
  email: string;
  firstName: string;
  lastName: string;
  stripePriceId: string;
}

/**
 * Input interface for the create gift subscription lambda
 */
export interface CreateGiftSubscriptionInput {
  paymentMethodId: string;
  stripeCustomerId: string;
  buyerFirstName: string;
  buyerLastName: string;
  buyerUserName: string;
  recipient: Recipient;
}

/**
 * Output interface for the create gift subscription lambda
 */
export interface CreateGiftSubscriptionOutput {
  uuid: string;
  subscriptionId: string;
}

// Error message constant for subscription creation failures
export const SUBSCRIPTION_CREATION_FAILED = 'Failed to create subscription';

/**
 * Lambda handler for creating gift subscriptions
 * This function performs the following operations:
 * 1. Checks if the gift recipient exists in Keycloak
 * 2. Creates a new Stripe subscription with gift metadata
 * 3. Validates the subscription status
 */
export const handler: Handler = async (
  event: CreateGiftSubscriptionInput,
  context: Context
): Promise<CreateGiftSubscriptionOutput> => {
  // Add Lambda context to logger for request tracking
  logger.addContext(context);
  logger.info('Received event', { event });

  const { recipient, paymentMethodId, stripeCustomerId } = event;

  const receiverEmail = recipient.email;
  const stripePriceId = recipient.stripePriceId;

  try {
    // Verify if the recipient already exists in Keycloak
    // If they exist, use their ID; otherwise generate a new UUID
    const { userExists, userId } = await checkKeycloakUserExists(receiverEmail);
    const uuid: string = userExists && userId ? userId : uuidv4();

    logger.info('User status', {
      exists: userExists,
      uuid
    });

    // Initialize Stripe client
    const stripe = await stripeClient();

    // Create a new subscription in Stripe.
    const subscription: Stripe.Subscription = await stripe.subscriptions.create(
      {
        customer: stripeCustomerId,
        items: [{ price: stripePriceId }],
        default_payment_method: paymentMethodId,
        automatic_tax: { enabled: true },
        metadata: {
          gift_subscription_receiver_email: receiverEmail,
          gift_subscription_receiver_uuid: uuid
        }
      }
    );

    // Log successful subscription creation
    logger.info('Subscription created', {
      subscriptionId: subscription.id,
      status: subscription.status,
      metadata: subscription.metadata
    });

    // Verify that the subscription was activated successfully
    if (subscription.status !== 'active') {
      throw new Error(SUBSCRIPTION_CREATION_FAILED);
    }

    return {
      uuid,
      subscriptionId: subscription.id
    };
  } catch (error) {
    // Log any errors that occur during the process
    logger.error('Error in subscription creation', { error });
    // Preserve the original error message if it's an Error instance,
    // otherwise return the generic failure message
    throw error instanceof Error
      ? error
      : new Error(SUBSCRIPTION_CREATION_FAILED);
  }
};
