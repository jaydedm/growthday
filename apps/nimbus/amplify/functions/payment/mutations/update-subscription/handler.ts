import { env } from '$amplify/env/update-subscription';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { Logger } from '@aws-lambda-powertools/logger';
import { getEnvVarBySuffix } from '../../../../utils/get-env-var-by-suffix';
import { getUserAttributes } from '../../../utils/cognito';
import {
  stripeClient,
  StripeIntentType,
  StripeSubscriptionStatus
} from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';
import { Schema } from '../../../../data/resource';
import { appsyncClient } from '../../../utils/appsync-client';
import { GraphQLResult } from 'aws-amplify/api';
import Stripe from 'stripe';
import { grantEntitlement } from '../../../utils/revenue-cat';

const logger = new Logger({
  serviceName: 'UpdateSubscriptionHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

type TrialFrequency = 'DAY' | 'MONTH' | 'YEAR';

interface OfferingOverrides {
  trialDuration?: number;
  trialFrequency?: TrialFrequency;
}

const getOfferingQuery = /* GraphQL */ `
  query GetOffering($id: ID!) {
    getOffering(id: $id) {
      overrides {
        skipCreditCard
        trialDuration
        trialFrequency
      }
      products {
        items {
          product {
            priceId
            entitlements {
              identifier
            }
          }
        }
      }
    }
  }
`;

/**
 * Fetches offering details from AppSync.
 */
async function getOffering(offeringId: string): Promise<any> {
  const result = (await appsyncClient.graphql({
    query: getOfferingQuery,
    variables: { id: offeringId }
  })) as GraphQLResult<{ getOffering: any }>;

  if (!result.data?.getOffering) {
    throw new Error(`Offering ${offeringId} was not found.`);
  }

  return result.data.getOffering;
}

/**
 * Gets offering details with matching price ID and calculates trial duration.
 */
async function getOfferingDetails(offeringId: string, priceId: string) {
  try {
    const offering: any = await getOffering(offeringId);

    const product = findMatchingProduct(offering, priceId);
    const trialDays = calculateTrialDays(offering.overrides);

    return {
      skipCreditCard: offering.overrides?.skipCreditCard ?? false,
      trialDays,
      //TODO: Is valid in case of multiple entitlements?
      entitlementId: product.entitlements[0]?.identifier
    };
  } catch (error) {
    logger.error('Error fetching offering details', { error, offeringId });
    throw new Error('OFFERING_FETCH_ERROR');
  }
}

/**
 * Finds product with matching stripe price ID.
 */
function findMatchingProduct(offering: any, priceId: string) {
  const product = offering.products?.items.find(
    (item: { product: { priceId: string } }) => {
      return item.product?.priceId === priceId;
    }
  )?.product;

  if (!product) {
    throw new Error('INVALID_PRICE_ID');
  }

  return product;
}

/**
 * Calculates trial days based on duration and frequency.
 */
const daysMultiplier: Record<TrialFrequency, number> = {
  DAY: 1,
  MONTH: 30,
  YEAR: 365
};

function calculateTrialDays(overrides?: OfferingOverrides): number {
  if (!overrides?.trialDuration || !overrides?.trialFrequency) {
    return 0;
  }

  const multiplier = daysMultiplier[overrides.trialFrequency];
  return multiplier ? overrides.trialDuration * multiplier : 0;
}

/**
 * Verifies payment intent status.
 */
async function verifyPaymentIntent(paymentIntentId: string, intentType: any) {
  const stripe = await stripeClient();

  if (intentType === StripeIntentType.PAYMENT_INTENT) {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      throw new Error('PAYMENT_VERIFICATION_FAILED');
    }
  } else if (intentType === StripeIntentType.SETUP_INTENT) {
    const setupIntent = await stripe.setupIntents.retrieve(paymentIntentId);
    if (setupIntent.status !== 'succeeded') {
      throw new Error('SETUP_VERIFICATION_FAILED');
    }
  } else {
    throw new Error('INVALID_INTENT_TYPE');
  }
}

/**
 * Creates stripe subscription and handles SCA requirements.
 */
async function createStripeSubscription(
  stripeCustomerId: string,
  priceId: string,
  trialDays: number,
  {
    uuid,
    campaignId,
    offeringStackId,
    offeringId,
    marketingData
  }: {
    uuid: string;
    campaignId?: string | null;
    offeringStackId?: string | null;
    offeringId?: string | null;
    marketingData?: any;
  }
) {
  const stripe = await stripeClient();

  const subscription = await stripe.subscriptions.create({
    customer: stripeCustomerId,
    items: [{ price: priceId }],
    payment_behavior: 'error_if_incomplete',
    expand: ['latest_invoice.payment_intent'],
    trial_period_days: trialDays ?? 0,
    metadata: {
      user_uuid: uuid,
      campaign_id: campaignId ?? '',
      offering_id: offeringId ?? '',
      offering_stack_id: offeringStackId ?? '',
      ...(marketingData
        ? {
            campaign_data: JSON.stringify(marketingData)
          }
        : {})
    }
  });

  if (
    subscription.status !== StripeSubscriptionStatus.ACTIVE &&
    subscription.status !== StripeSubscriptionStatus.TRIALING
  ) {
    return handleStripeSubscriptionStatus(subscription);
  }

  return { success: true };
}

/**
 * Handles different subscription statuses and returns appropriate response.
 */
function handleStripeSubscriptionStatus(subscription: Stripe.Subscription) {
  if (subscription.pending_setup_intent) {
    const setupIntent = subscription.pending_setup_intent as Stripe.SetupIntent;
    return {
      success: false,
      requiresAction: true,
      paymentIntent: {
        id: setupIntent.id,
        type: StripeIntentType.SETUP_INTENT,
        clientSecret: setupIntent.client_secret,
        invoiceId: subscription.id
      }
    };
  }

  if (
    subscription.latest_invoice &&
    typeof subscription.latest_invoice !== 'string' &&
    subscription.latest_invoice.payment_intent &&
    typeof subscription.latest_invoice.payment_intent !== 'string'
  ) {
    const paymentIntent = subscription.latest_invoice
      .payment_intent as Stripe.PaymentIntent;
    return {
      success: false,
      requiresAction: true,
      paymentIntent: {
        id: paymentIntent.id,
        type: StripeIntentType.PAYMENT_INTENT,
        clientSecret: paymentIntent.client_secret,
        invoiceId: subscription.id
      }
    };
  }

  return { success: true };
}

/**
 * Main handler for updating subscription.
 */
export const handler: Schema['updateSubscription']['functionHandler'] = async (
  event
) => {
  logger.info('Update Subscription handler started');

  try {
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;
    const {
      priceId,
      offeringId,
      paymentIntentId,
      intentType,
      campaignId,
      offeringStackId,
      marketingData
    } = event.arguments;

    const userAttributes = await getUserAttributes({ userPoolId, username });
    const uuid = userAttributes['custom:uuid'];
    const stripeCustomerId = userAttributes['custom:stripe_customer_id'];

    if (!uuid) {
      throw new Error('UUID_NOT_FOUND');
    }

    const { skipCreditCard, trialDays, entitlementId } =
      await getOfferingDetails(offeringId, priceId);

    if (skipCreditCard) {
      await grantEntitlement(uuid, entitlementId, getEpochTime(trialDays));
      return { success: true };
    }

    if (!stripeCustomerId) {
      throw new Error('STRIPE_CUSTOMER_ID_NOT_FOUND');
    }

    if (paymentIntentId) {
      await verifyPaymentIntent(paymentIntentId, intentType);
      return { success: true };
    }

    return await createStripeSubscription(
      stripeCustomerId,
      priceId,
      trialDays,
      {
        uuid,
        offeringId,
        campaignId,
        offeringStackId,
        marketingData
      }
    );
  } catch (error) {
    logger.error('Error in Update Subscription handler', { error });
    throw error;
  }
};

/**
 * Calculates epoch time in milliseconds for given number of days from now.
 */
export function getEpochTime(days: number): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Date.now() + days * MS_PER_DAY;
}
