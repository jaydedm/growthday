import { a } from '@aws-amplify/backend';
import { getPaymentMethodHandler } from '../../functions/payment/queries/get-payment-method/resource';
import { addPaymentMethodHandler } from '../../functions/payment/mutations/add-payment-method/resource';
import { updatePaymentMethodHandler } from '../../functions/payment/mutations/update-payment-method/resource';
import { cancelSubscriptionHandler } from '../../functions/payment/mutations/cancel-subscription/resource';
import { purchaseOfferHandler } from '../../functions/payment/mutations/purchase-offer/resource';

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
    message: a.string(),
    requiresAction: a.boolean(),
    paymentIntents: a.ref('StripeIntentResponse').array()
  }),

  /**
   * Represents a stripe payment intent object
   */
  StripeIntentResponse: a.customType({
    id: a.string(),
    type: a.string(),
    clientSecret: a.string(),
    invoiceId: a.string(),
    offerId: a.string()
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
      stripeIntentIds: a.string().array(),
      stripeIntentTypes: a.string().array(),
      stripeIntentClientSecrets: a.string().array(),
      stripeIntentInvoiceIds: a.string().array(),
      stripeIntentOfferIds: a.string().array()
    })
    .returns(a.ref('PurchaseResult'))
    .handler(a.handler.function(purchaseOfferHandler))
    .authorization((allow) => [allow.authenticated()])
};
