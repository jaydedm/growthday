import { a } from '@aws-amplify/backend';

export const userSubscriptionSchema = {
  UserSubscription: a
    .model({
      owner: a.string(),
      // references internal `Product.id`, not column `productId`
      productId: a.id().required(),
      product: a.belongsTo('Product', 'productId'),
      // stripeSubscriptionId or appleSubscriptionId or partnerSubscriptionId
      subscriptionId: a.string().required(),
      purchaseDate: a.datetime(),
      renewalDate: a.datetime(),
      expirationDate: a.datetime(),
      // A set of statuses used by RevenueCat in Braze integration
      // https://www.revenuecat.com/docs/integrations/third-party-integrations/braze#subscription-status-attribute
      status: a.enum([
        'ACTIVE',
        'CANCELLED_TRIAL',
        'CANCELLED',
        'EXPIRED_PROMOTIONAL',
        'EXPIRED',
        'GRACE_PERIOD_TRIAL',
        'GRACE_PERIOD',
        'INTRO',
        'PAUSED',
        'PROMOTIONAL',
        'TRIAL'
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
      // a subset of RevenueCat event types (might be extended)
      type: a.enum(['CANCELLATION', 'INITIAL_PURCHASE', 'RENEWAL']),
      // references internal `Product.id`, not column `productId`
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
