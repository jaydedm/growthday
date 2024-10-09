import { a } from '@aws-amplify/backend';

export const productSchema = {
  OfferingImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    url: a.url().required()
  }),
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
      title: a.string().required(),
      frequency: a.enum(['MONTH', 'YEAR', 'ONE_TIME']),
      stripePriceId: a.string().required(),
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
      title: a.string().required(),
      slugId: a.id().required(),
      isDefault: a.boolean().default(false),
      image: a.ref('OfferingImage').required(),
      description: a.string(),
      cta: a.string().default('Continue'),
      products: a.hasMany('OfferingProduct', 'offeringId'),
      features: a.ref('OfferingFeature').array(),
      overrides: a.ref('OfferingOverrides')
    })
    .identifier(['slugId'])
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
    ])
};
