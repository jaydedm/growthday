import { env } from '$amplify/env/purchase-offer';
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
import Stripe from 'stripe';

const logger = new Logger({
  serviceName: 'PurchaseOfferHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const userPoolId = getEnvVarBySuffix(env, 'AUTH_USERPOOL_ID');

interface UserInfo {
  stripeCustomerId: string;
  paymentMethodId: string;
  uuid: string;
}

interface StripeIntentResponse {
  id: string;
  type: string;
  clientSecret: string | null;
  invoiceId: string;
  offerId: string;
}

interface PurchaseResult {
  success: boolean;
  message: string;
  requiresAction?: boolean;
  paymentIntents?: StripeIntentResponse[];
}

interface Offer {
  id: string;
  type: string;
  offeringId: string;
}

interface StripeIntent {
  id: string;
  type: string;
  clientSecret: string;
  invoiceId: string;
  offerId: string;
}

/**
 * Handler for the purchaseOffer mutation.
 * Purchases offers for the authenticated user, handling both one-time and recurring offers.
 *
 * @param event - The AppSync event containing the mutation arguments and user identity.
 * @returns The purchase confirmation details or payment intent information for client-side handling.
 * @throws Error if there's an issue with the purchase process.
 */
export const handler: Schema['purchaseOffer']['functionHandler'] = async (
  event
) => {
  logger.info('PurchaseOffer handler started');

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
      stripeIntentInvoiceIds,
      stripeIntentOfferIds,

      campaignId,
      offeringStackId,
      marketingData
    } = event.arguments;

    const userInfo = await getUserInfo(username);
    const stripe = await stripeClient();

    const { offers, stripeIntents } = processInput(
      offerIds as string[],
      offerTypes as string[],
      stripeIntentIds,
      stripeIntentTypes,
      stripeIntentClientSecrets,
      stripeIntentInvoiceIds,
      stripeIntentOfferIds,
      offeringIds
    );

    if (stripeIntents && stripeIntents.length > 0) {
      return await verifyPaymentIntent(stripe, stripeIntents, userInfo.uuid);
    }

    return await processOffers(stripe, offers, userInfo, {
      campaignId,
      offeringStackId,
      marketingData
    });
  } catch (error) {
    logger.error('Error in PurchaseOffer handler', { error });
    throw error;
  }
};

/**
 * Retrieves user information from Cognito user attributes.
 *
 * @param username - The username of the user.
 * @returns A promise that resolves to the UserInfo object.
 * @throws Error if the Stripe customer ID is not found.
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
 * Verifies a payment intent
 *
 * @param stripe - The Stripe instance.
 * @param stripeIntentRequests List of stripe intent that were verified by the user
 * @param uuid - The UUID of the customer.
 * @returns A promise that resolves to the PurchaseResult.
 * @throws Error if the payment verification fails.
 */
async function verifyPaymentIntent(
  stripe: Stripe,
  stripeIntentRequests: StripeIntentResponse[],
  uuid: string
): Promise<PurchaseResult> {
  const verificationResults = await Promise.all(
    stripeIntentRequests.map(async (request) => {
      try {
        if (request.type === StripeIntentType.PAYMENT_INTENT) {
          const paymentIntent = await stripe.paymentIntents.retrieve(
            request.id
          );
          if (paymentIntent.status !== 'succeeded') {
            throw new Error('PAYMENT_VERIFICATION_FAILED');
          }
        } else if (request.type === StripeIntentType.SETUP_INTENT) {
          const setupIntent = await stripe.setupIntents.retrieve(request.id);
          if (setupIntent.status !== 'succeeded') {
            throw new Error('SETUP_VERIFICATION_FAILED');
          }
        } else {
          throw new Error('INVALID_INTENT_TYPE');
        }

        return { request: request, success: true };
      } catch (error) {
        logger.error('Error verifying intent', { error, intentId: request.id });
        throw error;
      }
    })
  );

  const allSucceeded = verificationResults.every((result) => result.success);
  const failedOffers = verificationResults.filter((result) => !result.success);

  if (allSucceeded) {
    return {
      success: true,
      message: 'All payments verified and processed successfully'
    };
  } else {
    return {
      success: false,
      message: 'Some payments failed verification',
      paymentIntents: failedOffers.map((result) => result.request)
    };
  }
}

/**
 * Processes multiple offers for purchase.
 *
 * @param stripe - The Stripe instance.
 * @param offers list of offer Ids and offer type
 * @param userInfo - The user information.
 * @param campaignId - The campaign id.
 * @param offeringStackId - The offering stack id.
 * @param marketingData - Marketing data object.
 * @returns A promise that resolves to the PurchaseResult.
 */
async function processOffers(
  stripe: Stripe,
  offers: Offer[],
  userInfo: UserInfo,
  {
    campaignId,
    offeringStackId,
    marketingData
  }: {
    campaignId?: string | null;
    offeringStackId?: string | null;
    marketingData?: any;
  }
): Promise<PurchaseResult> {
  const intentResponses: StripeIntentResponse[] = [];

  for (const offer of offers) {
    if (offer.type === 'ONE_TIME') {
      const response = await processOneTimeOffer(stripe, offer, userInfo, {
        campaignId,
        offeringStackId,
        marketingData
      });
      if (response) intentResponses.push(response);
    } else {
      const response = await processRecurringOffer(stripe, offer, userInfo, {
        campaignId,
        offeringStackId,
        marketingData
      });
      if (response) intentResponses.push(response);
    }
  }

  if (intentResponses.length > 0) {
    return {
      success: false,
      message: 'Some offers require additional action',
      requiresAction: true,
      paymentIntents: intentResponses
    };
  }

  return {
    success: true,
    message: 'Offers purchased successfully'
  };
}

/**
 * Processes a one-time offer purchase.
 *
 * @param stripe - The Stripe instance.
 * @param offer - The offer details.
 * @param userInfo - The user information.
 * @param campaignId - The campaign id.
 * @param offeringStackId - The offering stack id.
 * @param marketingData - Marketing data object.
 * @returns A promise that resolves to a StripeIntentResponse if further action is required, or null if successful.
 */
async function processOneTimeOffer(
  stripe: Stripe,
  offer: Offer,
  userInfo: UserInfo,
  {
    campaignId,
    offeringStackId,
    marketingData
  }: {
    campaignId?: string | null;
    offeringStackId?: string | null;
    marketingData?: any;
  }
): Promise<StripeIntentResponse | null> {
  const invoice = await createAndPayInvoice(stripe, offer, userInfo, {
    campaignId,
    offeringStackId,
    marketingData
  });

  if (invoice.status === 'paid') {
    return null;
  }

  const expandedInvoice = await stripe.invoices.retrieve(invoice.id, {
    expand: [StripeIntentType.PAYMENT_INTENT]
  });
  const intent = expandedInvoice.payment_intent as Stripe.PaymentIntent;

  if (intent && intent.status !== 'succeeded') {
    return {
      id: intent.id,
      type: 'payment',
      clientSecret: intent.client_secret,
      invoiceId: invoice.id,
      offerId: offer.id
    };
  }

  return null;
}

/**
 * Creates and attempts to pay an invoice for a one-time offer.
 *
 * @param stripe - The Stripe instance.
 * @param offer - The offer details.
 * @param userInfo - The user information.
 * @param campaignId - The campaign id.
 * @param offeringStackId - The offering stack id.
 * @param marketingData - Marketing data object.
 * @returns A promise that resolves to the Stripe Invoice.
 */
async function createAndPayInvoice(
  stripe: Stripe,
  offer: Offer,
  userInfo: UserInfo,
  {
    campaignId,
    offeringStackId,
    marketingData
  }: {
    campaignId?: string | null;
    offeringStackId?: string | null;
    marketingData?: any;
  }
): Promise<Stripe.Invoice> {
  const invoice = await stripe.invoices.create({
    customer: userInfo.stripeCustomerId,
    auto_advance: false,
    default_payment_method: userInfo.paymentMethodId,
    metadata: {
      user_uuid: userInfo.uuid,
      campaign_id: campaignId ?? '',
      offering_id: offer.offeringId ?? '',
      offering_stack_id: offeringStackId ?? '',
      ...(marketingData
        ? {
            campaign_data: JSON.stringify(marketingData)
          }
        : {})
    }
  });

  await stripe.invoiceItems.create({
    customer: userInfo.stripeCustomerId,
    price: offer.id,
    invoice: invoice.id
  });

  try {
    return await stripe.invoices.pay(invoice.id, { off_session: false });
  } catch (error) {
    const stripeError = error as Stripe.StripeRawError;
    if (stripeError.statusCode === 402) {
      // Payment requires authentication, return the invoice for further processing
      return await stripe.invoices.retrieve(invoice.id);
    }
    // If it's an Error but not a 402, re-throw it
    logger.error('Error: Stripe invoice payment', { error });
    throw new Error('STRIPE_INVOICE_PAYMENT_ERROR');
  }
}

/**
 * Processes a recurring offer purchase.
 *
 * @param stripe - The Stripe instance.
 * @param offer - The offer details.
 * @param userInfo - The user information.
 * @param campaignId - The campaign id.
 * @param offeringStackId - The offering stack id.
 * @param marketingData - Marketing data object.
 * @returns A promise that resolves to a StripeIntentResponse if further action is required, or null if successful.
 * @throws Error if there's an issue with the subscription or payment intent.
 */
async function processRecurringOffer(
  stripe: Stripe,
  offer: Offer,
  userInfo: UserInfo,
  {
    campaignId,
    offeringStackId,
    marketingData
  }: {
    campaignId?: string | null;
    offeringStackId?: string | null;
    marketingData?: any;
  }
): Promise<StripeIntentResponse | null> {
  const subscription = await createSubscription(stripe, offer, userInfo, {
    campaignId,
    offeringStackId,
    marketingData
  });

  if (
    subscription.status !== StripeSubscriptionStatus.ACTIVE &&
    subscription.status !== StripeSubscriptionStatus.TRIALING
  ) {
    // Check if subscription requires SCA check
    if (subscription.pending_setup_intent) {
      const setupIntent =
        subscription.pending_setup_intent as Stripe.SetupIntent;

      return {
        id: setupIntent.id,
        type: StripeIntentType.SETUP_INTENT,
        clientSecret: setupIntent.client_secret,
        invoiceId: subscription.id,
        offerId: offer.id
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
        id: paymentIntent.id,
        type: StripeIntentType.PAYMENT_INTENT,
        clientSecret: paymentIntent.client_secret,
        invoiceId: subscription.id,
        offerId: offer.id
      };
    }
  }

  return null;
}

/**
 * Creates a Stripe subscription for a recurring offer.
 *
 * @param stripe - The Stripe instance.
 * @param offer - The offer details.
 * @param userInfo - The user information.
 * @param campaignId - The campaign id.
 * @param offeringStackId - The offering stack id.
 * @param marketingData - Marketing data object.
 * @returns A promise that resolves to the created Stripe Subscription.
 */
async function createSubscription(
  stripe: Stripe,
  offer: Offer,
  userInfo: UserInfo,
  {
    campaignId,
    offeringStackId,
    marketingData
  }: {
    campaignId?: string | null;
    offeringStackId?: string | null;
    marketingData?: any;
  }
): Promise<Stripe.Subscription> {
  const subscriptionParams: Stripe.SubscriptionCreateParams = {
    customer: userInfo.stripeCustomerId,
    items: [{ price: offer.id }],
    payment_behavior: 'allow_incomplete',
    payment_settings: {
      payment_method_types: ['card'],
      save_default_payment_method: 'on_subscription'
    },
    expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
    default_payment_method: userInfo.paymentMethodId,
    automatic_tax: { enabled: true },
    metadata: {
      user_uuid: userInfo.uuid,
      campaign_id: campaignId ?? '',
      offering_id: offer.offeringId ?? '',
      offering_stack_id: offeringStackId ?? '',
      ...(marketingData
        ? {
            campaign_data: JSON.stringify(marketingData)
          }
        : {})
    }
  };

  return await stripe.subscriptions.create(subscriptionParams);
}

/**
 * Converts the Flat input arrays into the objects
 *
 * @param offerIds - Offer Price Ids array
 * @param offerTypes - Offer Type array (ONE_TIME, RECURRING)
 * @param stripeIntentIds - Stripe Intent Ids array
 * @param stripeIntentTypes - Stripe Intent type array
 * @param stripeIntentClientSecrets - Stripe Intent client secrets
 * @param stripeIntentInvoiceIds - Stripe Intent invoice Ids
 * @param stripeIntentOfferIds - Stripe Intent offer Ids
 * @param offeringIds - Appsync offer Ids
 * @returns Offer and StripeIntentResponse objects
 */
function processInput(
  offerIds: string[],
  offerTypes: string[],
  stripeIntentIds: any,
  stripeIntentTypes: any,
  stripeIntentClientSecrets: any,
  stripeIntentInvoiceIds: any,
  stripeIntentOfferIds: any,
  offeringIds?: Array<string | null | undefined> | null
): { offers: Offer[]; stripeIntents: StripeIntent[] | null } {
  // Validate input lengths
  if (offerIds.length !== offerTypes.length) {
    logger.error('offerIds and offerTypes different length', {
      offerIds: offerIds.length,
      offerTypes: offerTypes.length
    });
    throw new Error('INVALID_OFFER_REQUEST');
  }

  // Construct offers array
  const offers: Offer[] = offerIds.map((id, index) => ({
    id,
    type: offerTypes[index],
    offeringId: offeringIds?.[index] ?? ''
  }));

  if (!stripeIntentIds) {
    return { offers, stripeIntents: null };
  }

  if (
    stripeIntentIds.length !== stripeIntentTypes.length ||
    stripeIntentIds.length !== stripeIntentClientSecrets.length ||
    stripeIntentIds.length !== stripeIntentInvoiceIds.length ||
    stripeIntentIds.length !== stripeIntentOfferIds.length
  ) {
    logger.error('Stripe Intents array have different length');
    throw new Error('INVALID_STRIPE_INTENT_REQUEST');
  }

  // Construct stripeIntents array
  const stripeIntents: StripeIntent[] = stripeIntentIds.map(
    (id: any, index: string | number) => ({
      id,
      type: stripeIntentTypes[index],
      clientSecret: stripeIntentClientSecrets[index],
      invoiceId: stripeIntentInvoiceIds[index],
      offerId: stripeIntentOfferIds[index]
    })
  );

  return { offers, stripeIntents };
}
