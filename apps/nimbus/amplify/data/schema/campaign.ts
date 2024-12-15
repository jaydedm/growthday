import { a } from '@aws-amplify/backend';

export const campaignSchema = {
  Campaign: a
    .model({
      readableTitle: a.string().required(),
      isDefault: a.boolean().default(false),
      offeringStackId: a.id(),
      offeringStack: a.belongsTo('OfferingStack', 'offeringStackId')
    })
    .disableOperations(['subscriptions', 'delete'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
};
