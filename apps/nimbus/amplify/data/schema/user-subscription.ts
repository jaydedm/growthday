import { a } from '@aws-amplify/backend';

export const userSubscriptionSchema = {
  UserSubscription: a
    .model({
      owner: a.string(),
      productId: a.id().required(),
      product: a.belongsTo('Product', 'productId'),
      // stripeSubscriptionId or appleSubscriptionId or partnerSubscriptionId
      subscriptionId: a.string().required(),
      purchaseDate: a.datetime(),
      expirationDate: a.datetime(),
      // A set of statuses used by RevenueCat in Braze integration
      // https://www.revenuecat.com/docs/integrations/third-party-integrations/braze#subscription-status-attribute
      status: a.enum([
        'ACTIVE',
        'CANCELLED',
        'CANCELLED_TRIAL',
        'GRACE_PERIOD',
        'GRACE_PERIOD_TRIAL',
        'INTRO',
        'TRIAL',
        'EXPIRED',
        'EXPIRED_PROMOTIONAL',
        'PAUSED',
        'PROMOTIONAL'
      ]),
      userTransactions: a.hasMany('UserTransaction', 'userSubscriptionId')
    })
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['status']),
      index('subscriptionId')
    ])
    .disableOperations(['subscriptions'])
    .authorization((allow) => [allow.owner().to(['read'])]),
  UserTransaction: a
    .model({
      id: a.id(),
      owner: a.string(),
      productId: a.id().required(),
      product: a.belongsTo('Product', 'productId'),
      currency: a.string(),
      price: a.integer(),
      store: a.string().required(),
      userSubscriptionId: a.id(),
      userSubscription: a.belongsTo('UserSubscription', 'userSubscriptionId'),
      transactionDate: a.datetime().required()
    })
    .secondaryIndexes((index) => [index('owner').sortKeys(['transactionDate'])])
    .disableOperations(['subscriptions'])
    .authorization((allow) => [allow.owner().to(['read'])])
};
