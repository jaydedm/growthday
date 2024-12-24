import { a } from '@aws-amplify/backend';
import { getPaymentMethodHandler } from '../../functions/payment/queries/get-payment-method/resource';
import { addPaymentMethodHandler } from '../../functions/payment/mutations/add-payment-method/resource';
import { updatePaymentMethodHandler } from '../../functions/payment/mutations/update-payment-method/resource';
import { cancelSubscriptionHandler } from '../../functions/payment/mutations/cancel-subscription/resource';
import { purchaseOfferHandler } from '../../functions/payment/mutations/purchase-offer/resource';
import { getEntitlementsHandler } from '../../functions/payment/queries/get-entitlements/resource';
import { getStripeScheduledSubscriptionHandler } from '../../functions/payment/queries/get-stripe-scheduled-subscription/resource';
import { getStripeSubscriptionProratedAmountHandler } from '../../functions/payment/queries/get-stripe-subscription-prorated-amount/resource';
import { getStripePriceHandler } from '../../functions/payment/queries/get-stripe-price/resource';
import { getStripeTransactionsHandler } from '../../functions/payment/queries/get-stripe-transactions/resource';
import { getStripeSubscriptionsHandler } from '../../functions/payment/queries/get-stripe-subscriptions/resource';
import { getStripeExternalSubscriptionsHandler } from '../../functions/payment/queries/get-stripe-external-subscriptions/resource';
import { renewOfferHandler } from '../../functions/payment/mutations/renew-offer/resource';
import { updateSubscriptionHandler } from '../../functions/payment/mutations/update-subscription/resource';

export const paymentSchema = {
  /**
   * Represents an address associated with a payment method.
   */
  Address: a.customType({
    line1: a.string(),
    line2: a.string(),
    city: a.string(),
    state: a.string(),
    zip: a.string(),
    country: a.string()
  }),

  /**
   * Represents a payment method with its associated details.
   */
  PaymentMethod: a.customType({
    id: a.string().required(),
    brand: a.string().required(),
    last4: a.string().required(),
    expMonth: a.integer().required(),
    expYear: a.integer().required(),
    name: a.string(),
    address: a.ref('Address')
  }),

  /**
   * Represents the cancel subscription response type
   */
  CancelSubscriptionResult: a.customType({
    success: a.boolean(),
    message: a.string()
  }),

  /**
   * Represents a purchase result response (offer purchase, offer renew)
   */
  PurchaseResult: a.customType({
    success: a.boolean().required(),
    requiresAction: a.boolean(),
    paymentIntents: a.ref('StripeIntentResponse').array()
  }),

  /**
   * Represents a stripe payment intent object
   */
  StripeIntentResponse: a.customType({
    id: a.string(),
    type: a.string(),
    clientSecret: a.string()
  }),

  /**
   * Represents a subscriber object from revenue cat (It will be a proxy endpoint response)
   */
  RevenueCatSubscriber: a.customType({
    // This field is map so the keys are dynamic only json type supports this
    entitlements: a.json(),
    firstSeen: a.string(),
    managementUrl: a.string(),
    // This field is map so the keys are dynamic only json type supports this
    nonSubscriptions: a.json(),
    originalAppUserId: a.string(),
    originalApplicationVersion: a.string(),
    originalPurchaseDate: a.string(),
    // This field is map so the keys are dynamic only json type supports this
    otherPurchases: a.json(),
    // This field is map so the keys are dynamic only json type supports this
    subscriptions: a.json()
  }),

  /**
   * Represents the main subscription response from the RevenueCat API
   */
  RevenueCatEntitlementResponse: a.customType({
    requestDate: a.string().required(),
    subscriber: a.ref('RevenueCatSubscriber').required()
  }),

  /**
   * Represents the Stripe invoice line item for
   */
  StripeTransactionLineItem: a.customType({
    title: a.string().required(),
    description: a.string().required(),
    periodStart: a.datetime(),
    periodEnd: a.datetime(),
    priceId: a.string(),
    amount: a.integer().required(),
    tax: a.integer().required(),
    quantity: a.integer().required()
  }),

  StripeTransactionStatus: a.enum([
    'TxDraft',
    'TxOpen',
    'TxPaid',
    'TxUncollectible',
    'TxVoid'
  ]),

  /**
   * Represents the Stripe invoice object
   */
  StripeTransaction: a.customType({
    id: a.string().required(),
    amount: a.integer().required(),
    tax: a.integer().required(),
    currency: a.string().required(),
    status: a.ref('StripeTransactionStatus'),
    date: a.string().required(),
    description: a.string().required(),
    invoicePdfUrl: a.url(),
    lineItems: a.ref('StripeTransactionLineItem').array().required()
  }),

  /**
   * Represents the Stripe transaction response object with pagination
   */
  StripeTransactionsResponse: a.customType({
    items: a.ref('StripeTransaction').array().required(),
    nextToken: a.string()
  }),

  /**
   * Represents the Stripe subscription line item
   */
  StripePurchaseLineItem: a.customType({
    id: a.string().required(),
    name: a.string().required(),
    priceId: a.string().required(),
    amount: a.integer().required(),
    quantity: a.integer().required(),
    currency: a.string().required(),
    interval: a.enum(['day', 'month', 'week', 'year', 'one_time'])
  }),

  /**
   * Represents the Stripe price line item
   */
  StripePrice: a.customType({
    id: a.string().required(),
    productId: a.string().required(),
    name: a.string().required(),
    amount: a.integer().required(),
    currency: a.string().required(),
    interval: a.enum(['day', 'month', 'week', 'year', 'one_time'])
  }),

  /**
   * Represents the Stripe subscription object
   */
  StripeSubscription: a.customType({
    id: a.string().required(),
    scheduleId: a.string(),
    status: a.enum([
      'active',
      'canceled',
      'incomplete',
      'incomplete_expired',
      'past_due',
      'paused',
      'trialing',
      'unpaid'
    ]),
    periodStart: a.datetime(),
    periodEnd: a.datetime(),
    trialStart: a.datetime(),
    trialEnd: a.datetime(),
    canceledAt: a.datetime(),
    endedAt: a.datetime(),
    createdAt: a.datetime(),
    startDate: a.datetime(),
    item: a.ref('StripePurchaseLineItem').required(),
    product: a.ref('ProductCustomType').required(),
    type: a.enum(['MEMBERSHIP', 'TEAMS', 'GIFT_SUBSCRIPTION', 'NONE'])
  }),

  /**
   * Represents the Stripe subscription schedule object
   */
  StripeSubscriptionSchedule: a.customType({
    id: a.string().required(),
    status: a.enum([
      'active',
      'canceled',
      'completed',
      'not_started',
      'released'
    ]),
    periodStart: a.datetime(),
    periodEnd: a.datetime(),
    canceledAt: a.datetime(),
    releasedAt: a.datetime(),
    createdAt: a.datetime(),
    item: a.ref('StripePurchaseLineItem').required(),
    product: a.ref('ProductCustomType').required()
  }),

  /**
   * Represents the subscription prorated amount object
   */
  StripeSubscriptionProratedAmount: a.customType({
    totalInCents: a.integer(),
    subTotalInCents: a.integer(),
    taxInCents: a.integer(),
    currency: a.string()
  }),

  /**
   * Represents the offer renewal response
   */
  RenewOfferResponse: a.customType({
    success: a.boolean().required(),
    message: a.string().required(),
    requiresAction: a.boolean(),
    paymentIntent: a.customType({
      id: a.string(),
      clientSecret: a.string(),
      type: a.string(),
      subscriptionId: a.string()
    })
  }),

  /**
   * Query to retrieve the user's current payment method.
   */
  getPaymentMethod: a
    .query()
    .returns(a.ref('PaymentMethod'))
    .handler(a.handler.function(getPaymentMethodHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Query to retrieve the user's entitlements from revenue cat
   */
  getEntitlements: a
    .query()
    .returns(a.ref('RevenueCatEntitlementResponse'))
    .handler(a.handler.function(getEntitlementsHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Query to retrieve the user's active, canceled, expired and trial subscriptions
   */
  getStripeSubscriptions: a
    .query()
    .returns(a.ref('StripeSubscription').array().required())
    .handler(a.handler.function(getStripeSubscriptionsHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Query to retrieve a scheduled subscription by its id.
   */
  getStripeScheduledSubscription: a
    .query()
    .arguments({
      scheduleId: a.string().required()
    })
    .returns(a.ref('StripeSubscriptionSchedule'))
    .handler(a.handler.function(getStripeScheduledSubscriptionHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Query to retrieve the teams or gifted subscriptions that are not directly linked to user's stripe account
   * but linked to buyer's stripe account
   */
  getStripeExternalSubscriptions: a
    .query()
    .returns(a.ref('StripeSubscription').array().required())
    .handler(a.handler.function(getStripeExternalSubscriptionsHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Query to retrieve the stripe price from price id
   */
  getStripePrice: a
    .query()
    .arguments({
      stripePriceId: a.string().required()
    })
    .returns(a.ref('StripePrice').required())
    .handler(a.handler.function(getStripePriceHandler))
    .authorization((allow) => [
      allow.authenticated(),
      allow.publicApiKey(),
      allow.guest()
    ]),

  /**
   * Query to retrieve the user's paid stripe invoices
   */
  getStripeTransactions: a
    .query()
    .arguments({
      limit: a.integer(),
      nextToken: a.string()
    })
    .returns(a.ref('StripeTransactionsResponse'))
    .handler(a.handler.function(getStripeTransactionsHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Query to prorated amount before subscription update
   */
  getStripeSubscriptionProratedAmount: a
    .query()
    .arguments({
      subscriptionId: a.string().required(),
      subscriptionItemId: a.string().required(),
      stripePriceId: a.string().required(),
      newQuantity: a.integer().required()
    })
    .returns(a.ref('StripeSubscriptionProratedAmount'))
    .handler(a.handler.function(getStripeSubscriptionProratedAmountHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Mutation to add a new payment method for the user.
   */
  addPaymentMethod: a
    .mutation()
    .arguments({
      paymentMethodId: a.string().required()
    })
    .returns(a.ref('PaymentMethod'))
    .handler(a.handler.function(addPaymentMethodHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Mutation to update the user's existing payment method.
   */
  updatePaymentMethod: a
    .mutation()
    .arguments({
      paymentMethodId: a.string().required()
    })
    .returns(a.ref('PaymentMethod'))
    .handler(a.handler.function(updatePaymentMethodHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Mutation to cancel subscription both offer subscription and plan subscriptions
   */
  cancelSubscription: a
    .mutation()
    .arguments({
      subscriptionId: a.string().required()
    })
    .returns(a.ref('CancelSubscriptionResult'))
    .handler(a.handler.function(cancelSubscriptionHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   * Mutation to purchase new offers
   */
  purchaseOffer: a
    .mutation()
    .arguments({
      offerIds: a.string().array().required(),
      offerTypes: a.string().array().required(),
      offeringIds: a.string().array(),
      marketingData: a.json(),
      offeringStackId: a.string(),
      campaignId: a.string(),
      stripeIntentIds: a.string().array(),
      stripeIntentTypes: a.string().array(),
      stripeIntentClientSecrets: a.string().array(),
      paymentMethodId: a.string()
    })
    .returns(a.ref('PurchaseResult'))
    .handler(a.handler.function(purchaseOfferHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   *  Mutation to renew cancelled offers
   */
  renewOffer: a
    .mutation()
    .arguments({
      offerId: a.string().required(),
      stripeIntentId: a.string(),
      stripeIntentType: a.string(),
      stripeSubscriptionId: a.string()
    })
    .returns(a.ref('RenewOfferResponse'))
    .handler(a.handler.function(renewOfferHandler))
    .authorization((allow) => [allow.authenticated()]),

  /**
   *  Mutation to create and update subscription plans
   */
  updateSubscription: a
    .mutation()
    .arguments({
      priceId: a.string().required(),
      offeringId: a.string().required(),
      marketingData: a.json(),
      offeringStackId: a.string(),
      campaignId: a.string(),
      paymentIntentId: a.string(),
      subscriptionId: a.string(),
      intentType: a.string(),
      paymentMethodId: a.string(),
      canDowngrade: a.boolean()
    })
    .returns(a.ref('PurchaseResult'))
    .handler(a.handler.function(updateSubscriptionHandler))
    .authorization((allow) => [allow.authenticated()])
};
