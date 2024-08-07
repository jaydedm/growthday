import { a } from '@aws-amplify/backend';
import { getPaymentMethodHandler } from '../../functions/payment/queries/get-payment-method/resource';
import { addPaymentMethodHandler } from '../../functions/payment/mutations/add-payment-method/resource';
import { updatePaymentMethodHandler } from '../../functions/payment/mutations/update-payment-method/resource';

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
    .authorization((allow) => [allow.authenticated()])
};
