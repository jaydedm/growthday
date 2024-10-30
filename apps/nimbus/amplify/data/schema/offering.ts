import { a } from '@aws-amplify/backend';

export const offeringSchema = {
  OfferingFeature: a.customType({
    title: a.string().required(),
    icon: a.enum([
      'CHECK',
      'CHECK_CIRCLE',
      'ADD',
      'ADD_CIRCLE',
      'MINUS',
      'MINUS_CIRCLE'
    ])
  }),
  OfferingOverrides: a.customType({
    skipCreditCard: a.boolean(),
    trialDuration: a.integer(),
    trialFrequency: a.enum(['DAY', 'MONTH', 'YEAR'])
  }),
  Product: a
    .model({
      title: a.string(),
      frequency: a.enum(['MONTH', 'YEAR', 'ONE_TIME']),
      stripePriceId: a.id().required(),
      stripeProductId: a.string().required(),
      offerings: a.hasMany('OfferingProduct', 'productId')
    })
    .identifier(['stripePriceId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),

  Offering: a
    .model({
      title: a.string(),
      image: a.ref('CdnImage'),
      description: a.string(),
      cta: a.string().default('Continue'),
      products: a.hasMany('OfferingProduct', 'offeringId'),
      features: a.ref('OfferingFeature').array(),
      overrides: a.ref('OfferingOverrides'),
      offeringStackOfferings: a.hasMany('OfferingStack', 'offeringId'),
      offeringStackOrderBumps: a.hasMany('OfferingStack', 'orderBumpId'),
      offeringStackUpsellOfferings: a.hasMany(
        'OfferingStackUpsell',
        'offeringId'
      )
    })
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
      title: a.string(),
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
      upsellYes: a.belongsTo('OfferingStackUpsell', 'upsellYesId'),
      upsellYesParent: a.hasOne('OfferingStackUpsell', 'upsellYesId'),
      upsellNoId: a.id(),
      upsellNo: a.belongsTo('OfferingStackUpsell', 'upsellNoId'),
      upsellNoParent: a.hasOne('OfferingStackUpsell', 'upsellNoId'),
      offeringStackId: a.id().required(),
      offeringStack: a.belongsTo('OfferingStack', 'offeringStackId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
};
