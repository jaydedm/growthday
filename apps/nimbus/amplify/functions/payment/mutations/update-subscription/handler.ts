import { env } from '$amplify/env/update-subscription';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { Stripe } from 'stripe';
import { Schema } from '../../../../data/resource';
import {
  EnumProductStore,
  EnumProductSubscriptionGroup
} from '../../../../strapi-data-sync/functions/sqs/strapi';
import { coerceArray } from '../../../../utils/coerce-array';
import { keyBy } from '../../../../utils/key-by';
import { grantEntitlement } from '../../../utils/revenue-cat';
import { stripeClient } from '../../../utils/stripe';
import {
  createStripeSubscription,
  intervalDaysMap,
  getUserInfo,
  IntentResponse,
  PurchaseMetadata,
  updateStripeSubscription,
  verifyPaymentIntent
} from '../../../utils/stripe-api';
import { assertAuthValidation } from '../../../utils/validations';
import { listProductByStore } from '../../graphql/product';
import { GetOffering, getOffering } from './graphql';

const logger = new Logger({
  serviceName: 'UpdateSubscriptionHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

async function getOfferingDetails(offeringId: string, priceId: string) {
  try {
    logger.debug('Fetching offering details', { offeringId, priceId });

    const offering = await getOffering(logger, offeringId);
    logger.debug('Retrieved offering', { offering });

    if (offering) {
      const product = findMatchingProduct(offering, priceId);
      const trialDays = calculateTrialDays(offering.overrides);

      const details = {
        skipCreditCard: offering.overrides?.skipCreditCard ?? false,
        trialDays,
        entitlementId: coerceArray(product.entitlements)?.[0]?.identifier ?? ''
      };

      logger.debug('Calculated offering details', { details });
      return details;
    }

    return {
      skipCreditCard: false,
      trialDays: 0,
      entitlementId: ''
    };
  } catch (error) {
    logger.error('Error fetching offering details', { error, offeringId });
    throw new Error('OFFERING_FETCH_ERROR');
  }
}

function findMatchingProduct(offering: GetOffering, priceId: string) {
  logger.debug('Finding matching product', { offering, priceId });

  const product = offering.products?.find(
    (item) => item.product?.priceId === priceId
  )?.product;

  if (!product) {
    logger.error('No matching product found', { priceId });
    throw new Error('INVALID_PRICE_ID');
  }

  logger.debug('Found matching product', { product });
  return product;
}

function calculateTrialDays(overrides?: GetOffering['overrides']): number {
  logger.debug('Calculating trial days', { overrides });

  if (!overrides?.trialDuration || !overrides?.trialFrequency) {
    return 0;
  }

  const interval =
    overrides.trialFrequency.toLowerCase() as Stripe.Price.Recurring.Interval;

  const multiplier = intervalDaysMap[interval];
  const days = multiplier ? overrides.trialDuration * multiplier : 0;

  logger.debug('Calculated trial days', { days, multiplier, overrides });
  return days;
}

async function findCurrentMembershipSubscription(stripeCustomerId: string) {
  logger.debug('Finding current membership subscription', { stripeCustomerId });

  const stripe = await stripeClient();
  const [stripeSubscriptions, dbProducts] = await Promise.all([
    stripe.subscriptions.list({
      customer: stripeCustomerId,
      limit: 100
    }),
    listProductByStore(logger, {
      store: EnumProductStore.STRIPE_GROWTHDAYINC,
      subscriptionGroup: EnumProductSubscriptionGroup.MEMBERSHIP_PLANS
    })
  ]);

  logger.debug('Retrieved stripe and db data', {
    subscriptionCount: stripeSubscriptions.data.length,
    productCount: dbProducts.length
  });

  const productsByStripeId = keyBy(dbProducts, 'priceId');
  const subscription = stripeSubscriptions.data.find((subscription) =>
    subscription.items.data.some((item) => productsByStripeId[item.price.id])
  );

  logger.debug('Found membership subscription', { subscription });
  return subscription;
}

export const handler: Schema['updateSubscription']['functionHandler'] = async (
  event
) => {
  logger.info('Update Subscription handler started', { event });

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
      marketingData,
      paymentMethodId,
      canDowngrade
    } = event.arguments;

    logger.debug('Processing update subscription request', {
      arguments: event.arguments,
      identity: event.identity
    });

    const { skipCreditCard, trialDays, entitlementId } =
      await getOfferingDetails(offeringId, priceId);
    logger.debug('Retrieved offering details', {
      skipCreditCard,
      trialDays,
      entitlementId
    });

    const userInfo = await getUserInfo(
      logger,
      username,
      paymentMethodId,
      skipCreditCard
    );
    logger.debug('Retrieved user info', { userInfo });

    if (skipCreditCard) {
      logger.info('Skipping credit card and granting entitlement', {
        userId: userInfo.uuid,
        entitlementId,
        trialDays
      });

      if (entitlementId) {
        await grantEntitlement(
          userInfo.uuid,
          entitlementId,
          getEpochTime(trialDays)
        );
      }
      return { success: true };
    }

    if (paymentIntentId && intentType) {
      logger.debug('Verifying payment intent', {
        paymentIntentId,
        intentType
      });
      await verifyPaymentIntent(paymentIntentId, intentType);
      return { success: true };
    }

    const currentMembershipSubscription =
      await findCurrentMembershipSubscription(userInfo.stripeCustomerId);
    logger.debug('Current membership subscription', {
      currentMembershipSubscription
    });

    const purchaseMetadata: PurchaseMetadata = {
      offering_id: offeringId,
      campaign_id: campaignId,
      offering_stack_id: offeringStackId,
      campaign_data: marketingData
    };

    let intentResponse: IntentResponse | null | undefined;

    if (currentMembershipSubscription) {
      logger.debug('Updating existing subscription', {
        subscription: currentMembershipSubscription,
        metadata: purchaseMetadata,
        priceId,
        canDowngrade
      });

      intentResponse = await updateStripeSubscription({
        subscription: currentMembershipSubscription,
        userInfo,
        metadata: purchaseMetadata,
        priceId,
        canDowngrade
      });
    } else {
      logger.debug('Creating new subscription', {
        userInfo,
        metadata: purchaseMetadata,
        priceId,
        trialDays
      });

      intentResponse = await createStripeSubscription({
        priceId,
        trialDays,
        userInfo,
        metadata: purchaseMetadata
      });
    }

    logger.debug('Subscription processing result', { intentResponse });

    return intentResponse
      ? {
          success: false,
          requiresAction: true,
          paymentIntents: [intentResponse]
        }
      : { success: true };
  } catch (error) {
    logger.error('Error in Update Subscription handler', { error });
    throw error;
  }
};

export function getEpochTime(days: number): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Date.now() + days * MS_PER_DAY;
}
