import { a } from '@aws-amplify/backend';

export const entitySchema = {
  EntityVisibility: a.enum(['PUBLIC', 'PRIVATE', 'UNLISTED']),
  EntityType: a.enum([
    'DAILYFIRE',
    'REPLAY',
    'FEATURED_VIDEO',
    'COURSE_LESSON',
    'COURSE_CHAPTER',
    'COURSE'
  ]),
  EntityImageType: a.enum([
    'BACKGROUND',
    'BANNER',
    'LANDSCAPE',
    'PORTRAIT',
    'THUMBNAIL',
    'TITLE'
  ]),
  EntityImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    imageType: a.ref('EntityImageType').required(),
    url: a.url().required()
  }),
  EntityShareContent: a.customType({
    title: a.string().required(),
    description: a.string().required(),
    images: a.ref('EntityImage').array()
  }),
  Entity: a
    .model({
      slugId: a.id().required(),
      entityType: a.ref('EntityType').required(),
      title: a.string().required(),
      description: a.string(),
      publishAt: a.date(),
      validUntil: a.date(),
      visibility: a.ref('EntityVisibility').required(),
      shareContent: a.ref('EntityShareContent'),
      images: a.ref('EntityImage').array(),
      assets: a.hasMany('Asset', 'entityId'),
      tags: a.hasMany('EntityTag', 'entityId'),
      order: a.integer().default(0),
      // ID of the root entity of a CourseLesson and Chapter
      rootSlugId: a.id(),
      children: a.hasOne('EntityRelations', 'childId'),
      parentId: a.id(),
      parent: a.belongsTo('EntityRelations', 'parentId')
    })
    .identifier(['slugId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
    .secondaryIndexes((index) => [index('entityType').sortKeys(['publishAt'])]),
  EntityRelations: a
    .model({
      childId: a.id().required(),
      entity: a.belongsTo('Entity', 'childId'),
      entities: a.hasMany('Entity', 'parentId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),
  SocialProof: a
    .model({
      entityId: a.id().required(),
      // Versioning used for transactional update to social proof via lambda
      version: a.integer().default(1),
      likesCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.group('content'),
          allow.owner()
        ]),
      commentsCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.group('content'),
          allow.owner()
        ]),
      sharesCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.group('content'),
          allow.owner()
        ]),
      likes: a
        .hasMany('EntityLike', 'entityId')
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.owner()
        ])
    })
    .identifier(['entityId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['create', 'read', 'update']),
      allow.group('content')
    ]),
  EntityTag: a
    .model({
      entityId: a.id().required(),
      tagId: a.id().required(),
      entity: a.belongsTo('Entity', 'entityId'),
      tag: a.belongsTo('Tag', 'tagId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),
  Tag: a
    .model({
      name: a.string().required(),
      entities: a.hasMany('EntityTag', 'tagId')
    })
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),
  searchHitEntity: a.customType({
    _index: a.string(),
    _id: a.string(),
    _score: a.float(),
    _source: a.customType({
      createdAt: a.datetime(),
      images: a.ref('EntityImage').array(),
      slugId: a.string(),
      visibility: a.string(),
      entityType: a.string(),
      rootSlugId: a.string(),
      description: a.string(),
      title: a.string(),
      parentId: a.string(),
      order: a.integer(),
      updatedAt: a.datetime(),
      publishAt: a.date(),
      validUntil: a.datetime()
    })
  }),
  searchResults: a.customType({
    took: a.integer(),
    total: a.integer(),
    hits: a.ref('searchHitEntity').array(),
    suggest: a.string()
  }),
  /**
   * Intended for usage as the full string query.
   * Used for a query_string based search for COURSES, COURSE_LESSONS, REPLAYS, ETC.
   * This will suppress private, unreleased content.
   *
   * If there are no results, please check suggestions for a "Did you mean" response.
   *
   * @param {Object} args - The arguments for the search query.
   * @param {string} args.query - The search query string to be used in the query_string search. Example: "introduction to productivity"
   * @param {number} [args.pageSize] - The number of results to return per page. Example: 10
   * @param {number} [args.pageStart] - The starting point for pagination. Example: 0 for the first page, 10 for the second page if pageSize is 10.
   * @param {boolean} [args.enableSuggestions] - Whether to enable suggestions in case of no results.
   */
  searchEntities: a
    .query()
    .arguments({
      query: a.string().required(),
      pageSize: a.integer(),
      pageStart: a.integer(),
      enableSuggestions: a.boolean()
    })
    .returns(a.ref('searchResults'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'EntityHttpDataSource',
        entry: '../resolvers/search-entities.js'
      })
    )
};
