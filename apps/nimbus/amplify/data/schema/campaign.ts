import { a } from '@aws-amplify/backend';

export const campaignSchema = {
  Campaign: a
    .model({
      title: a.string(),
      isDefault: a.boolean().default(false),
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
