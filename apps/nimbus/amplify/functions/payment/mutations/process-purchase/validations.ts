import { Logger } from '@aws-lambda-powertools/logger';
import { Stripe } from 'stripe';
import { Nullable } from '../../../../types';
import { keyBy } from '../../../../utils/key-by';
import { isSubscriptionDowngrade } from '../../../utils/stripe-api';
import type { PurchaseType } from './handler';

export function assertStripeIntentValidation(
  {
    stripeIntentIds,
    stripeIntentTypes,
    stripeIntentClientSecrets
  }: {
    stripeIntentIds: Nullable<string>[];
    stripeIntentTypes: Nullable<Nullable<string>[]>;
    stripeIntentClientSecrets: Nullable<Nullable<string>[]>;
  },
  logger: Logger
) {
  if (
    stripeIntentIds.length !== stripeIntentTypes?.length ||
    stripeIntentIds.length !== stripeIntentClientSecrets?.length
  ) {
    logger.error('Stripe Intents array have different length', {
      stripeIntentIds,
      stripeIntentTypes,
      stripeIntentClientSecrets
    });
    throw new Error('INVALID_STRIPE_INTENT_REQUEST');
  }
}

export function assertStripeExistingPurchasesValidation(
  {
    userInvoices,
    userSubscriptions,
    membership,
    membershipStripePrice,
    offers,
    subscriptions,
    canDowngradeMembership,
    existingMembershipSubscription
  }: {
    userInvoices: Stripe.Invoice[];
    userSubscriptions: Stripe.Subscription[];
    existingMembershipSubscription: Nullable<Stripe.Subscription>;
    membership: Nullable<PurchaseType>;
    membershipStripePrice: Nullable<Stripe.Price>;
    offers: Nullable<PurchaseType[]>;
    subscriptions: Nullable<PurchaseType[]>;
    canDowngradeMembership?: boolean;
  },
  logger: Logger
) {
  if (membership && membershipStripePrice && !canDowngradeMembership) {
    if (
      existingMembershipSubscription &&
      existingMembershipSubscription.status !== 'trialing'
    ) {
      const existingPrice = existingMembershipSubscription.items.data[0].price;

      const isDowngrade = isSubscriptionDowngrade(
        existingPrice,
        membershipStripePrice
      );

      if (isDowngrade) {
        logger.error('Membership already exists, downgrading is not allowed', {
          existingSubscriptionId: existingMembershipSubscription.id,
          existingPriceId: existingPrice.id,
          newPriceId: membershipStripePrice.id
        });
        throw new Error('MEMBERSHIP_EXISTS');
      }
    }
  }

  if (subscriptions?.length) {
    const subscriptionsMap = keyBy(subscriptions, 'priceId');

    const existingSubscription = userSubscriptions.find((userSubscription) =>
      userSubscription.items.data.some(
        (item) => subscriptionsMap[item.price.id]
      )
    );

    if (existingSubscription) {
      logger.error('One of the subscriptions already exists', {
        existingSubscriptionId: existingSubscription.id
      });
      throw new Error('SUBSCRIPTION_EXISTS');
    }
  }

  if (offers?.length) {
    const offersMap = keyBy(offers, 'priceId');

    const existingOffer = userInvoices.find((invoice) =>
      invoice.lines.data.some((item) => item.price && offersMap[item.price.id])
    );

    if (existingOffer) {
      logger.error('One of the offers already exists', {
        existingOfferId: existingOffer.id
      });
      throw new Error('OFFER_EXISTS');
    }
  }
}
