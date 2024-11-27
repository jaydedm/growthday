import { a } from '@aws-amplify/backend';

export const offeringSchema = {
  OfferingOverrides: a.customType({
    skipCreditCard: a.boolean(),
    trialDuration: a.integer(),
    trialFrequency: a.enum(['DAY', 'MONTH', 'YEAR'])
  }),
  Product: a
    .model({
      readableTitle: a.string().required(),
      title: a.string(),
      source: a.enum(['STRIPE_MAIN', 'STRIPE_OLD', 'BODI', 'KAJABI']),
      frequency: a.enum(['MONTH', 'YEAR', 'ONE_TIME']),
      stripePriceId: a.string(),
      stripeProductId: a.string(),
      productSku: a.string(),
      subscriptionGroup: a.enum(['MEMBERSHIP_PLANS']),
      subscriptionGroupOrder: a.integer(),
      entitlement: a.customType({
        identifier: a.string().required(),
        revenueCatEntitlementId: a.string()
      }),
      offerings: a.hasMany('OfferingProduct', 'productId')
    })
    .secondaryIndexes((index) => [
      index('stripePriceId'),
      index('source'),
      index('productSku'),
      index('subscriptionGroup')
    ])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),

  // Product custom type to be mapped with
  ProductCustomType: a.customType({
    readableTitle: a.string().required(),
    title: a.string(),
    source: a.enum(['STRIPE_MAIN', 'STRIPE_OLD', 'BODI', 'KAJABI']),
    frequency: a.enum(['MONTH', 'YEAR', 'ONE_TIME']),
    stripePriceId: a.string(),
    stripeProductId: a.string(),
    productSku: a.string(),
    subscriptionGroup: a.enum(['MEMBERSHIP_PLANS']),
    subscriptionGroupOrder: a.integer(),
    entitlement: a.customType({
      identifier: a.string().required(),
      revenueCatEntitlementId: a.string()
    })
  }),

  Offering: a
    .model({
      readableTitle: a.string().required(),
      heading: a.string(),
      image: a.ref('CdnImage'),
      description: a.string(),
      cta: a.string().default('Continue'),
      media: a.hasOne('Asset', 'offeringId'),
      type: a.enum([
        'DAILYFIRE',
        'COURSE',
        'EVENT',
        'FEATURED_VIDEO',
        'CHALLENGE',
        'TEAM',
        'GIFT'
      ]),
      products: a.hasMany('OfferingProduct', 'offeringId'),
      overrides: a.ref('OfferingOverrides'),
      offeringStackOfferings: a.hasMany('OfferingStack', 'offeringId'),
      offeringStackOrderBumps: a.hasMany('OfferingStack', 'orderBumpId'),
      offeringStackUpsellOfferings: a.hasMany(
        'OfferingStackUpsell',
        'offeringId'
      )
    })
    .secondaryIndexes((index) => [index('type')])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),

  OfferingProduct: a
    .model({
      offeringId: a.id().required(),
      productId: a.id().required(),
      offering: a.belongsTo('Offering', 'offeringId'),
      product: a.belongsTo('Product', 'productId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),

  OfferingStack: a
    .model({
      readableTitle: a.string().required(),
      offeringId: a.id().required(),
      offering: a.belongsTo('Offering', 'offeringId'),
      orderBumpId: a.id(),
      orderBump: a.belongsTo('Offering', 'orderBumpId'),
      upsell: a.hasOne('OfferingStackUpsell', 'offeringStackId'),
      campaign: a.hasMany('Campaign', 'offeringStackId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),

  OfferingStackUpsell: a
    .model({
      offeringId: a.id().required(),
      offering: a.belongsTo('Offering', 'offeringId'),
      upsellYesId: a.id(),
      upsellYesParent: a.belongsTo('OfferingStackUpsell', 'upsellYesId'),
      upsellYes: a.hasOne('OfferingStackUpsell', 'upsellYesId'),
      upsellNoId: a.id(),
      upsellNoParent: a.belongsTo('OfferingStackUpsell', 'upsellNoId'),
      upsellNo: a.hasOne('OfferingStackUpsell', 'upsellNoId'),
      offeringStackId: a.id(),
      offeringStack: a.belongsTo('OfferingStack', 'offeringStackId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
};
