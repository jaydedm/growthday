import { a } from '@aws-amplify/backend';

export const assetSchema = {
  AssetType: a.enum([
    'IMAGE_URL',
    'AUDIO_URL',
    'PDF_URL',
    'VIDEO_URL',
    'LIVE_ROOM_URL',
    'VIMEO_ID',
    'WISTIA_ID',
    'YOUTUBE_ID'
  ]),
  Asset: a
    .model({
      locator: a.string().required(),
      title: a.string(),
      description: a.string(),
      assetType: a.ref('AssetType').required(),
      offeringId: a.id(),
      offering: a.belongsTo('Offering', 'offeringId'),
      entityId: a.id(),
      entity: a.belongsTo('Entity', 'entityId')
    })
    .secondaryIndexes((index) => [index('entityId'), index('offeringId')])
    .disableOperations(['subscriptions'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
};
