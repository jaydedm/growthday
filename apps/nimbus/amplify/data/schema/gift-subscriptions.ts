import { a } from '@aws-amplify/backend';
import { createGiftSubscriptionsHandler } from '../../functions/mutations/create-gift-subscriptions/resource';

export const giftSubscriptionSchema = {
  GiftRecipient: a
    .model({
      firstName: a.string(),
      lastName: a.string(),
      email: a.email(),
      stripePriceId: a.string(),
      subscriptionId: a.string(),
      createdAt: a.datetime().required(),
      owner: a.string().required(),
      buyerId: a.string().required()
    })
    .disableOperations(['subscriptions', 'list'])
    .authorization((allow) => [allow.authenticated().to(['read'])])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['createdAt']),
      index('buyerId').sortKeys(['createdAt'])
    ]),

  createGiftSubscriptions: a
    .mutation()
    .arguments({
      firstNames: a.string().array(),
      lastNames: a.string().array(),
      emails: a.string().array(),
      stripePriceIds: a.string().array(),
      paymentMethodId: a.string().required(),
      buyerFirstName: a.string(),
      buyerLastName: a.string()
    })
    .returns(
      a.customType({
        executionArn: a.string()
      })
    )
    .handler(a.handler.function(createGiftSubscriptionsHandler))
    .authorization((allow) => [allow.authenticated()])
};
