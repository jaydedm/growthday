import { env } from '$amplify/env/purchase-offer';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { Stripe } from 'stripe';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { stripeClient } from '../../../utils/stripe';
import {
  createAndPayInvoice,
  createStripeSubscription,
  getUserInfo,
  IntentResponse,
  PurchaseMetadata,
  PurchaseResult,
  UserInfo,
  verifyPaymentIntent
} from '../../../utils/stripe-purchase';
import { assertAuthValidation } from '../../../utils/validations';

const logger = new Logger({
  serviceName: 'PurchaseOfferHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

interface Offer {
  id: string;
  type: string;
  offeringId: string;
}

export const handler: Schema['purchaseOffer']['functionHandler'] = async (
  event
) => {
  logger.info('PurchaseOffer handler started', { event });

  try {
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;
    const {
      offerIds,
      offeringIds,
      offerTypes,
      stripeIntentIds,
      stripeIntentTypes,
      stripeIntentClientSecrets,
      campaignId,
      offeringStackId,
      marketingData,
      paymentMethodId
    } = event.arguments;

    logger.debug('Processing purchase offer input', {
      arguments: event.arguments,
      identity: event.identity
    });

    const { offers, stripeIntents } = processInput(
      offerIds,
      offeringIds,
      offerTypes,
      stripeIntentIds,
      stripeIntentTypes,
      stripeIntentClientSecrets
    );

    logger.debug('Processed input result', {
      offers,
      stripeIntents,
      paymentMethodId
    });

    if (stripeIntents && stripeIntents.length > 0) {
      logger.debug('Processing stripe intents', { stripeIntents });
      return verifyPaymentIntents(stripeIntents);
    }

    const userInfo = await getUserInfo(logger, username, paymentMethodId);
    logger.debug('User info retrieved', { userInfo });

    const purchaseMetadata: PurchaseMetadata = {
      campaign_id: campaignId,
      offering_stack_id: offeringStackId,
      campaign_data: marketingData
    };

    logger.debug('Purchase metadata created', { metadata: purchaseMetadata });

    const result = await processOffers({
      offers,
      userInfo,
      metadata: purchaseMetadata
    });

    logger.info('Purchase offer processing completed', { result });

    return result;
  } catch (error) {
    logger.error('Error in PurchaseOffer handler', { error });
    throw error;
  }
};

function processInput(
  offerIds?: Array<string | null | undefined> | null,
  offeringIds?: Array<string | null | undefined> | null,
  offerTypes?: Array<string | null | undefined> | null,
  stripeIntentIds?: Array<string | null | undefined> | null,
  stripeIntentTypes?: Array<string | null | undefined> | null,
  stripeIntentClientSecrets?: Array<string | null | undefined> | null
): { offers: Offer[]; stripeIntents: IntentResponse[] | null } {
  logger.debug('Processing input arrays', {
    offerIds,
    offeringIds,
    offerTypes,
    stripeIntentIds,
    stripeIntentTypes
  });

  if (offerIds && offerTypes && offerIds.length !== offerTypes.length) {
    logger.error('offerIds, offerTypes, offeringIds different length', {
      offerIds,
      offerTypes,
      offeringIds
    });
    throw new Error('INVALID_OFFER_REQUEST');
  }

  const offers = (offerIds
    ?.map((id, index) => ({
      id,
      type: offerTypes?.[index],
      offeringId: offeringIds?.[index] ?? ''
    }))
    ?.filter((offer) => offer.id && offer.type) ?? []) as Offer[];

  logger.debug('Constructed offers array', { offers });

  if (!stripeIntentIds) {
    return { offers, stripeIntents: null };
  }

  if (
    stripeIntentIds.length !== stripeIntentTypes?.length ||
    stripeIntentIds.length !== stripeIntentClientSecrets?.length
  ) {
    logger.error('Stripe Intents array have different length', {
      arrays: {
        stripeIntentIds,
        stripeIntentTypes,
        stripeIntentClientSecrets
      }
    });
    throw new Error('INVALID_STRIPE_INTENT_REQUEST');
  }

  const stripeIntents: IntentResponse[] = stripeIntentIds
    .map((id, index) => ({
      id,
      type: stripeIntentTypes?.[index],
      clientSecret: stripeIntentClientSecrets?.[index]
    }))
    .filter(
      (intent) => intent.id && intent.type && intent.clientSecret
    ) as IntentResponse[];

  logger.debug('Constructed stripe intents array', { stripeIntents });

  return { offers, stripeIntents };
}

async function verifyPaymentIntents(
  stripeIntentRequests: IntentResponse[]
): Promise<PurchaseResult> {
  logger.debug('Starting payment intent verification', {
    stripeIntentRequests
  });

  const verificationResults = await Promise.all(
    stripeIntentRequests.map(async (request) => {
      try {
        await verifyPaymentIntent(request.id, request.type);
        logger.debug('Intent verified successfully', { request });
        return { request, success: true };
      } catch (error) {
        logger.error('Error verifying intent', { error, request });
        return { request, success: false };
      }
    })
  );

  const allSucceeded = verificationResults.every((result) => result.success);
  const failedOffers = verificationResults.filter((result) => !result.success);

  logger.debug('Payment intent verification completed', {
    verificationResults,
    allSucceeded,
    failedCount: failedOffers.length
  });

  if (allSucceeded) {
    return {
      success: true
    };
  } else {
    return {
      success: false,
      paymentIntents: failedOffers.map((result) => result.request)
    };
  }
}

function getExistingSubscriptionsAndInvoices({
  offers,
  userInfo,
  stripe
}: {
  offers: Offer[];
  userInfo: UserInfo;
  stripe: Stripe;
}) {
  const hasOneTimeOffers = offers.some((offer) => offer.type === 'ONE_TIME');
  const hasRecurringOffers = offers.some((offer) => offer.type === 'RECURRING');

  logger.debug('Getting existing subscriptions and invoices', {
    hasOneTimeOffers,
    hasRecurringOffers,
    userInfo
  });

  return [
    hasOneTimeOffers
      ? stripe.invoices
          .list({
            customer: userInfo.stripeCustomerId,
            limit: 100,
            status: 'paid'
          })
          .then((invoices) => invoices.data)
      : Promise.resolve([]),
    hasRecurringOffers
      ? stripe.subscriptions
          .list({ customer: userInfo.stripeCustomerId, limit: 100 })
          .then((invoices) => invoices.data)
      : Promise.resolve([])
  ] as const;
}

async function processOffers({
  offers,
  userInfo,
  metadata
}: {
  offers: Offer[];
  userInfo: UserInfo;
  metadata: PurchaseMetadata;
}): Promise<PurchaseResult> {
  logger.debug('Starting processOffers', { offers, userInfo, metadata });

  const stripe = await stripeClient();
  const [invoices, subscriptions] = await Promise.all(
    getExistingSubscriptionsAndInvoices({ stripe, offers, userInfo })
  );

  logger.debug('Retrieved stripe data', { invoices, subscriptions });

  const intentResponses: Array<IntentResponse | null> = await Promise.all(
    offers.map(async (offer) => {
      const purchaseMetadata: PurchaseMetadata = {
        ...metadata,
        offering_id: offer.offeringId
      };

      logger.debug('Processing individual offer', {
        offer,
        metadata: purchaseMetadata
      });

      const response =
        offer.type === 'ONE_TIME'
          ? await processOneTimeOffer({
              offer,
              userInfo,
              metadata: purchaseMetadata,
              invoices
            })
          : await processRecurringOffer({
              offer,
              userInfo,
              metadata: purchaseMetadata,
              subscriptions
            });

      logger.debug('Individual offer processing result', {
        offerId: offer.id,
        response
      });

      return response;
    })
  );

  const filteredIntentResponses = intentResponses.filter(Boolean);

  logger.debug('Offers processing completed', {
    intentResponses,
    filteredResponses: filteredIntentResponses
  });

  if (filteredIntentResponses.length > 0) {
    return {
      success: false,
      requiresAction: true,
      paymentIntents: filteredIntentResponses
    };
  }

  return {
    success: true
  };
}

async function processOneTimeOffer({
  offer,
  userInfo,
  metadata,
  invoices
}: {
  offer: Offer;
  userInfo: UserInfo;
  metadata: PurchaseMetadata;
  invoices: Stripe.Invoice[];
}): Promise<IntentResponse | null> {
  logger.debug('Processing one-time offer', {
    offer,
    userInfo,
    metadata,
    invoices
  });

  const existingInvoice = invoices.find((invoice) =>
    invoice.lines.data.some((item) => item.price?.id === offer.id)
  );

  if (existingInvoice) {
    logger.debug('Found existing invoice', { existingInvoice });
    return null;
  }

  const response = await createAndPayInvoice({
    priceId: offer.id,
    metadata,
    userInfo
  });

  logger.debug('Created and paid invoice', { response });

  return response;
}

async function processRecurringOffer({
  offer,
  userInfo,
  metadata,
  subscriptions
}: {
  offer: Offer;
  userInfo: UserInfo;
  metadata: PurchaseMetadata;
  subscriptions: Stripe.Subscription[];
}): Promise<IntentResponse | null> {
  logger.debug('Processing recurring offer', {
    offer,
    userInfo,
    metadata,
    subscriptions
  });

  const existingSubscription = subscriptions.find((subscription) =>
    subscription.items.data.some((item) => item.price?.id === offer.id)
  );

  if (existingSubscription) {
    logger.debug('Found existing subscription', { existingSubscription });
    return null;
  }

  const response = await createStripeSubscription({
    trialDays: 0,
    priceId: offer.id,
    metadata,
    userInfo
  });

  logger.debug('Created subscription', { response });

  return response;
}
