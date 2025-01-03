import { env } from '$amplify/env/process-purchase';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import { Stripe } from 'stripe';
import type { Schema } from '../../../../data/resource';
import { Logger } from '@aws-lambda-powertools/logger';
import { Nullable } from '../../../../types';
import { grantEntitlement } from '../../../utils/revenue-cat';
import { stripeClient } from '../../../utils/stripe';
import {
  createAndPayInvoice,
  createStripeSubscription,
  findCurrentMembershipSubscription,
  getUserInfo,
  IntentResponse,
  PurchaseMetadata,
  PurchaseResult,
  updateStripeSubscription,
  UserInfo,
  verifyPaymentIntent
} from '../../../utils/stripe-api';
import { assertAuthValidation } from '../../../utils/validations';
import { listOfferingDetails, OfferingDetails } from './graphql';
import {
  assertStripeExistingPurchasesValidation,
  assertStripeIntentValidation
} from './validations';

const logger = new Logger({
  serviceName: 'ProcessPurchaseHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

export type PurchaseType = {
  priceId: string;
  interval: Schema['Product']['type']['billingInterval'];
  subscriptionGroup: Schema['Product']['type']['subscriptionGroup'];
  offeringId: string;
};

export const handler: Schema['processPurchase']['functionHandler'] = async (
  event
) => {
  logger.info('ProcessPurchase handler started', { event });

  try {
    assertAuthValidation(event);
    const { username } = event.identity as AppSyncIdentityCognito;

    logger.debug('Processing purchase offer input', {
      arguments: event.arguments,
      identity: event.identity
    });

    const { stripeIntents, membership, subscriptions, offers } = processInput(
      event.arguments
    );

    logger.debug('Processed input result', {
      stripeIntents,
      membership,
      subscriptions,
      offers
    });

    if (stripeIntents?.length) {
      logger.debug('Processing stripe intents', { stripeIntents });
      return verifyPaymentIntents(stripeIntents);
    }

    if (subscriptions?.length || offers?.length || membership) {
      const {
        paymentMethodId,
        campaignId,
        offeringStackId,
        marketingData,
        offeringIds,
        priceIds
      } = event.arguments;

      const offeringDetailsMap = await listOfferingDetails(
        {
          offeringIds,
          priceIds
        },
        logger
      );

      const freePriceIds = priceIds.filter(
        (priceId) => priceId && offeringDetailsMap[priceId]?.skipCreditCard
      ) as string[];

      const allPriceIdsAreFree = priceIds.length === freePriceIds.length;

      const userInfo = await getUserInfo(
        logger,
        username,
        paymentMethodId,
        allPriceIdsAreFree
      );
      logger.debug('User info retrieved', { userInfo });

      if (freePriceIds.length) {
        logger.debug('Processing free purchases', {
          freePriceIds,
          userInfo,
          offeringDetailsMap
        });

        await processFreePurchases({
          priceIds: freePriceIds,
          userInfo,
          offeringDetailsMap
        });
      }

      const purchaseMetadata: PurchaseMetadata = {
        campaign_id: campaignId,
        offering_stack_id: offeringStackId,
        campaign_data: marketingData
      };
      logger.debug('Purchase metadata created', { metadata: purchaseMetadata });

      // Determine the membership is paid or free by checking if the membership exists
      // and if its priceId does not have the 'skipCreditCard' flag in the offeringDetailsMap.
      const paidMembership =
        membership &&
        !offeringDetailsMap[(membership as unknown as PurchaseType).priceId]
          ?.skipCreditCard
          ? (membership as unknown as PurchaseType)
          : null;

      // Filter out offers that do not have the 'skipCreditCard' flag from the offeringDetailsMap.
      const paidOffers =
        offers?.filter(
          (offer) => !offeringDetailsMap[offer.priceId]?.skipCreditCard
        ) ?? [];

      // Filter out subscriptions that do not have the 'skipCreditCard' flag
      // from the offeringDetailsMap.
      const paidSubscriptions =
        subscriptions?.filter(
          (subscription) =>
            !offeringDetailsMap[subscription.priceId]?.skipCreditCard
        ) ?? [];

      const result = await processPurchases({
        membership: paidMembership,
        subscriptions: paidSubscriptions,
        offers: paidOffers,
        userInfo,
        metadata: purchaseMetadata,
        canDowngradeMembership: !campaignId,
        offeringDetailsMap
      });
      logger.info('Processing purchases completed', { result });
      return result;
    }
  } catch (error) {
    logger.error('Error in ProcessPurchase handler', { error });
    throw error;
  }

  return { success: true };
};

function processInput(input: Schema['processPurchase']['args']) {
  logger.debug('Processing input', {
    input
  });

  const { stripeIntentIds, stripeIntentClientSecrets, stripeIntentTypes } =
    input;

  if (stripeIntentIds?.length) {
    assertStripeIntentValidation(
      { stripeIntentIds, stripeIntentTypes, stripeIntentClientSecrets },
      logger
    );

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

    return { stripeIntents };
  }

  const { priceIds, offeringIds, billingIntervals, subscriptionGroups } = input;

  const offers: PurchaseType[] = [];
  const subscriptions: PurchaseType[] = [];
  let membership: PurchaseType | null = null;

  priceIds.forEach((priceId, index) => {
    const interval = billingIntervals[index] as PurchaseType['interval'];
    const subscriptionGroup = subscriptionGroups[
      index
    ] as PurchaseType['subscriptionGroup'];
    const offeringId = offeringIds[index];

    if (priceId && interval && subscriptionGroup && offeringId) {
      const newPurchase: PurchaseType = {
        priceId,
        interval,
        subscriptionGroup,
        offeringId
      };

      if (subscriptionGroup === 'MEMBERSHIP_PLANS') {
        if (!membership) {
          membership = newPurchase;
        }
      } else if (interval === 'ONE_TIME') {
        offers.push(newPurchase);
      } else {
        subscriptions.push(newPurchase);
      }
    }
  });

  logger.debug('Constructed purchase arrays', {
    offers,
    subscriptions,
    membership
  });

  return {
    offers,
    subscriptions,
    membership
  };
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

function fetchStripeUserData({
  retrieveInvoices,
  retrieveSubscriptions,
  membershipPriceId,
  userInfo,
  stripe
}: {
  retrieveInvoices?: boolean;
  retrieveSubscriptions?: boolean;
  membershipPriceId?: string;
  userInfo: UserInfo;
  stripe: Stripe;
}) {
  logger.debug('Getting existing subscriptions and invoices', {
    retrieveInvoices,
    retrieveSubscriptions,
    userInfo
  });

  return Promise.all([
    retrieveInvoices
      ? stripe.invoices
          .list({
            customer: userInfo.stripeCustomerId,
            limit: 100,
            status: 'paid'
          })
          .then((invoices) => invoices.data)
      : Promise.resolve([]),

    retrieveSubscriptions
      ? stripe.subscriptions
          .list({ customer: userInfo.stripeCustomerId, limit: 100 })
          .then((subscriptions) => subscriptions.data)
      : Promise.resolve([]),

    membershipPriceId ? stripe.prices.retrieve(membershipPriceId) : null,
    membershipPriceId
      ? findCurrentMembershipSubscription(userInfo.stripeCustomerId)
      : null
  ] as const);
}

function getEpochTime(days: number): number {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Date.now() + days * MS_PER_DAY;
}

async function processFreePurchases({
  priceIds,
  userInfo,
  offeringDetailsMap
}: {
  priceIds: string[];
  userInfo: UserInfo;
  offeringDetailsMap: Record<string, OfferingDetails | null>;
}) {
  const offerings = priceIds.map((priceId) => offeringDetailsMap[priceId]!);
  logger.debug('Starting free entitlement granting', {
    priceIds,
    userInfo,
    offerings
  });

  await Promise.all(
    offerings.map(async (offering) => {
      if (offering.entitlementId) {
        await grantEntitlement(
          userInfo.uuid,
          offering.entitlementId,
          getEpochTime(offering.trialDays)
        );
      }
    })
  );
}

async function processPurchases({
  membership,
  subscriptions,
  offers,
  userInfo,
  metadata,
  canDowngradeMembership,
  offeringDetailsMap
}: {
  membership: Nullable<PurchaseType>;
  offers: Nullable<PurchaseType[]>;
  subscriptions: Nullable<PurchaseType[]>;
  userInfo: UserInfo;
  metadata: PurchaseMetadata;
  canDowngradeMembership?: boolean;
  offeringDetailsMap: Record<string, OfferingDetails | null>;
}): Promise<PurchaseResult> {
  logger.debug('Starting processPurchases', {
    membership,
    subscriptions,
    offers,
    userInfo,
    metadata,
    canDowngradeMembership,
    offeringDetailsMap
  });

  const stripe = await stripeClient();

  const [
    userInvoices,
    userSubscriptions,
    membershipStripePrice,
    existingMembershipSubscription
  ] = await fetchStripeUserData({
    stripe,
    userInfo,
    retrieveInvoices: !!offers?.length,
    retrieveSubscriptions: !!(subscriptions?.length || membership),
    membershipPriceId: membership?.priceId
  });

  logger.debug('Retrieved stripe data', {
    userInvoices,
    userSubscriptions,
    membershipStripePrice,
    existingMembershipSubscription
  });

  assertStripeExistingPurchasesValidation(
    {
      userInvoices,
      userSubscriptions,
      membership,
      membershipStripePrice,
      subscriptions,
      offers,
      canDowngradeMembership,
      existingMembershipSubscription
    },
    logger
  );

  const promises: Promise<IntentResponse | null>[] = [];

  if (membership) {
    if (existingMembershipSubscription) {
      promises.push(
        updateStripeSubscription({
          subscription: existingMembershipSubscription,
          stripePrice: membershipStripePrice!,
          priceId: membership.priceId,
          userInfo,
          metadata
        })
      );
    } else {
      promises.push(
        createStripeSubscription({
          priceId: membership.priceId,
          userInfo,
          metadata,
          trialDays: offeringDetailsMap[membership.priceId]?.trialDays ?? 0
        })
      );
    }
  }

  if (offers?.length) {
    promises.push(
      ...offers.map((offer) =>
        createAndPayInvoice({
          priceId: offer.priceId,
          metadata,
          userInfo
        })
      )
    );
  }

  if (subscriptions?.length) {
    promises.push(
      ...subscriptions.map((subscription) =>
        createStripeSubscription({
          priceId: subscription.priceId,
          userInfo,
          metadata,
          trialDays: offeringDetailsMap[subscription.priceId]?.trialDays ?? 0
        })
      )
    );
  }

  const intentResponses = await Promise.all(promises);
  const filteredIntentResponses = intentResponses.filter(Boolean);

  logger.debug('Purchase processing completed', {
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
