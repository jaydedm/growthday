import { a } from '@aws-amplify/backend';

export const cdnSchema = {
  CdnImage: a.customType({
    url: a.url(),
    cdnId: a.id(),
    width: a.integer(),
    height: a.integer()
  }),
  CdnAssetUploadResponse: a.customType({
    id: a.string().required(),
    cdnUrl: a.string().required(),
    checksum: a.string(),
    uploadUrl: a.string(),
    uploadUrlExpiration: a.integer(),
    uploadUrlRequestMethod: a.enum(['PUT'])
  }),
  CdnAssetDeleteResponse: a.customType({
    id: a.string().required()
  }),
  CdnAudio: a.customType({
    cdnUrl: a.url().required(),
    id: a.id().required(),
  }),
  createCdnImage: a
    .mutation()
    .arguments({
      partitionId: a.string().required(),
      filename: a.string().required()
    })
    .returns(a.ref('CdnAssetUploadResponse'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'CdnHttpDataSource',
        entry: '../resolvers/create-cdn-image.js'
      })
    ),
  updateCdnImage: a
    .mutation()
    .arguments({
      id: a.string().required(),
      filename: a.string().required(),
      partitionId: a.string().required(),
      checksum: a.string().required()
    })
    .returns(a.ref('CdnAssetUploadResponse'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'CdnHttpDataSource',
        entry: '../resolvers/update-cdn-image.js'
      })
    ),
  deleteCdnImage: a
    .mutation()
    .arguments({
      id: a.string().required()
    })
    .returns(a.ref('CdnAssetDeleteResponse'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'CdnHttpDataSource',
        entry: '../resolvers/delete-cdn-image.js'
      })
    ),
  createCdnAudio: a
    .mutation()
    .arguments({
      partitionId: a.string().required(),
      filename: a.string().required(),
      url: a.string().required(),
    })
    .returns(a.ref('CdnAudio'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'CdnHttpDataSource',
        entry: '../resolvers/create-cdn-audio.js'
      })
    )
};
