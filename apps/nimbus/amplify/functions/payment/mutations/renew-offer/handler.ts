// @ts-ignore
import { env } from '$amplify/env/renew-offer';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import {
  stripeClient,
  StripeIntentType,
  StripeSubscriptionStatus
} from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import {
  getCustomerInfo,
  updateRevenueCatReceipt
} from '../../../utils/revenue-cat';
import Stripe from 'stripe';

const logger = new Logger({
  serviceName: 'RenewOfferHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

interface UserInfo {
  stripeCustomerId: string;
  paymentMethodId: string;
  uuid: string;
}

/**
 * Handler for renewing an offer.
 * This function processes the renewal of an offer, handling Stripe payment intents and subscriptions.
 *
 * @param event - The AppSync event containing the mutation arguments and user identity.
 * @returns An object indicating the success status and any additional payment actions required.
 * @throws Error if authentication fails, user is not entitled to the offer, or if there's an issue with Stripe operations.
 */
export const handler: Schema['renewOffer']['functionHandler'] = async (
  event
) => {
  logger.info('RenewOffer handler started');

  try {
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;
    const { offerId, stripeIntentId, stripeIntentType, stripeSubscriptionId } =
      event.arguments;

    const userInfo = await getUserInfo(username);
    const stripe = await stripeClient();

    if (stripeIntentId) {
      return await verifyPaymentIntent(
        stripe,
        stripeIntentId,
        stripeIntentType,
        stripeSubscriptionId,
        userInfo.uuid
      );
    }

    const entitlement = await getEntitlement(stripe, userInfo.uuid, offerId);
    if (!entitlement) {
      throw new Error('USER_NOT_ENTITLED_TO_OFFER');
    }

    return await processRenewal(stripe, offerId, entitlement, userInfo);
  } catch (error) {
    logger.error('Error in RenewOffer handler', { error });
    throw error;
  }
};

/**
 * Retrieves user information from Cognito.
 *
 * @param username - The username of the user.
 * @returns A Promise resolving to UserInfo object containing Stripe-related user data.
 * @throws Error if Stripe customer ID is not found for the user.
 */
async function getUserInfo(username: string): Promise<UserInfo> {
  logger.debug('Fetching user attributes', { username, userPoolId });

  const userAttributes = await getUserAttributes({ userPoolId, username });
  const {
    'custom:stripe_customer_id': stripeCustomerId,
    'custom:stripe_payment_id': paymentMethodId,
    'custom:uuid': uuid
  } = userAttributes;

  if (!stripeCustomerId) {
    logger.error('Stripe customer ID not found');
    throw new Error('STRIPE_CUSTOMER_NOT_FOUND');
  }

  return {
    stripeCustomerId,
    paymentMethodId,
    uuid
  };
}

/**
 * Verifies a Stripe payment or setup intent and updates the RevenueCat receipt.
 *
 * @param stripe - The Stripe client instance.
 * @param stripeIntentId - The ID of the Stripe intent to verify.
 * @param stripeIntentType - The type of the Stripe intent (payment or setup).
 * @param stripeSubscriptionId - The ID of the Stripe subscription.
 * @param uuid - The UUID of the user.
 * @returns A Promise resolving to an object indicating success or failure of the verification.
 * @throws Error if the intent verification fails or if the intent type is invalid.
 */
async function verifyPaymentIntent(
  stripe: Stripe,
  stripeIntentId: any,
  stripeIntentType: any,
  stripeSubscriptionId: any,
  uuid: string
): Promise<any> {
  if (stripeIntentType === StripeIntentType.PAYMENT_INTENT) {
    const paymentIntent = await stripe.paymentIntents.retrieve(stripeIntentId);
    if (paymentIntent.status !== 'succeeded') {
      throw new Error('PAYMENT_VERIFICATION_FAILED');
    }
  } else if (stripeIntentType === StripeIntentType.SETUP_INTENT) {
    const setupIntent = await stripe.setupIntents.retrieve(stripeIntentId);
    if (setupIntent.status !== 'succeeded') {
      throw new Error('SETUP_VERIFICATION_FAILED');
    }
  } else {
    throw new Error('INVALID_INTENT_TYPE');
  }

  await updateRevenueCatReceipt(uuid, stripeSubscriptionId);
  return {
    success: true,
    message: 'RENEWAL_PROCESSED_SUCCESSFULLY'
  };
}

/**
 * Retrieves the entitlement information for a given offer from RevenueCat.
 *
 * @param uuid - The UUID of the user.
 * @param offerId - The ID of the offer.
 * @returns A Promise resolving to the entitlement object or null if not found.
 */
async function getEntitlement(
  stripe: Stripe,
  uuid: string,
  offerId: string
): Promise<any> {
  const customerInfo = await getCustomerInfo(uuid);

  const price = await stripe.prices.retrieve(offerId);

  let productId;
  if (price.product && typeof price.product === 'string') {
    productId = price.product;
  } else {
    throw new Error('INVALID_STRIPE_PRICE_ID');
  }

  if (customerInfo?.subscriber?.entitlements) {
    const entitlements = customerInfo.subscriber.entitlements;
    for (const entitlementKey in entitlements) {
      const entitlement = entitlements[entitlementKey];
      if (entitlement.product_identifier === productId) {
        return {
          entitlement_id: entitlementKey,
          expires_date: entitlement.expires_date,
          grace_period_expires_date: entitlement.grace_period_expires_date,
          product_identifier: entitlement.product_identifier,
          purchase_date: entitlement.purchase_date
        };
      }
    }
  }

  return null; // Return null if no matching entitlement is found
}

/**
 * Processes the renewal of an offer, creating or updating a Stripe subscription.
 *
 * @param stripe - The Stripe client instance.
 * @param offerId - The ID of the offer to renew.
 * @param entitlement - The current entitlement information for the offer.
 * @param userInfo - The user's Stripe-related information.
 * @returns A Promise resolving to an object indicating the success of the renewal or any required additional actions.
 */
async function processRenewal(
  stripe: Stripe,
  offerId: string,
  entitlement: any,
  userInfo: UserInfo
): Promise<any> {
  const now = Date.now();
  let subscription: Stripe.Subscription;

  subscription = await createSubscription(
    stripe,
    offerId,
    userInfo,
    entitlement && entitlement.expiresDate > now ? entitlement.expiresDate : 0
  );

  if (
    subscription.status !== StripeSubscriptionStatus.ACTIVE &&
    subscription.status !== StripeSubscriptionStatus.TRIALING
  ) {
    // Check if subscription requires SCA check
    if (subscription.pending_setup_intent) {
      const setupIntent =
        subscription.pending_setup_intent as Stripe.SetupIntent;

      return {
        success: false,
        message: 'ADDITIONAL_ACTION_REQUIRED',
        requiresAction: true,
        paymentIntent: {
          id: setupIntent.id,
          clientSecret: setupIntent.client_secret,
          type: StripeIntentType.SETUP_INTENT,
          subscriptionId: subscription.id
        }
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
        success: false,
        message: 'ADDITIONAL_ACTION_REQUIRED',
        requiresAction: true,
        paymentIntent: {
          id: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          type: StripeIntentType.PAYMENT_INTENT,
          subscriptionId: subscription.id
        }
      };
    }
  }

  await updateRevenueCatReceipt(userInfo.uuid, subscription.id);
  return {
    success: true,
    message: 'RENEWAL_PROCESSED_SUCCESSFULLY'
  };
}

/**
 * Creates a new Stripe subscription for the offer.
 *
 * @param stripe - The Stripe client instance.
 * @param offerId - The ID of the offer to subscribe to.
 * @param userInfo - The user's Stripe-related information.
 * @param startTime - The start time for the subscription (in milliseconds).
 * @returns A Promise resolving to the created Stripe Subscription object.
 */
async function createSubscription(
  stripe: Stripe,
  offerId: string,
  userInfo: UserInfo,
  startTime: number
): Promise<Stripe.Subscription> {
  const subscriptionParams: Stripe.SubscriptionCreateParams = {
    customer: userInfo.stripeCustomerId,
    items: [{ price: offerId }],
    payment_behavior: 'allow_incomplete',
    payment_settings: {
      payment_method_types: ['card'],
      save_default_payment_method: 'on_subscription'
    },
    expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
    default_payment_method: userInfo.paymentMethodId,
    automatic_tax: { enabled: true }
  };

  if (startTime > 0) {
    subscriptionParams.trial_end = Math.floor(startTime / 1000); // Convert to seconds
  }

  return await stripe.subscriptions.create(subscriptionParams);
}
