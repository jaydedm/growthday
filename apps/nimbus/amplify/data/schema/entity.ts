import { a } from '@aws-amplify/backend';
import { getRecommendationsHandler } from '../../functions/queries/get-recommendations/resource';

export const entitySchema = {
  EntityVisibility: a.enum(['PUBLIC', 'PRIVATE', 'UNLISTED']),
  EntityType: a.enum([
    'DAILYFIRE',
    'REPLAY',
    'FEATURED_VIDEO',
    'COURSE_LESSON',
    'COURSE_CHAPTER',
    'COURSE',
    'EVENT',
    'CHALLENGE',
    'CHALLENGE_DAY',
    'CHALLENGE_TASK_ITEM',
    'CHALLENGE_TASK_JOURNAL',
    'CHALLENGE_TASK_SHARE',
    'GROWTH_REC'
  ]),
  EntityImageType: a.enum([
    'BACKGROUND',
    'BANNER',
    'LANDSCAPE',
    'PORTRAIT',
    'THUMBNAIL',
    'TITLE',
    'ENDED_BANNER',
    'REPLAY_BANNER'
  ]),
  EntityLiveState: a.enum([
    'UPCOMING', // Upcoming Event, meetup or Challenge
    'LIVE', // Live Status - may reflect on the card of the entity
    'ENDED', // Event that was once live, but has ended
    'ON_DEMAND', // DEFAULT - for all on-demand content
    'REDIRECT' // Used to redirect to another Entity
  ]),
  EntityImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    imageType: a.ref('EntityImageType').required(),
    url: a.url().required()
  }),
  EntityShareContent: a.customType({
    title: a.string(),
    description: a.string(),
    images: a.ref('EntityImage').array()
  }),
  Entity: a
    .model({
      // EntityId is a slug id or uuid
      id: a.id().required(),
      entityType: a.ref('EntityType').required(),
      title: a.string().required(),
      description: a.string(),
      publishAt: a.date(),
      validUntil: a.datetime(),
      liveState: a.ref('EntityLiveState'),
      startTime: a.datetime(),
      duration: a.float(),
      redirectId: a.id(),
      visibility: a.ref('EntityVisibility').required(),
      shareContent: a.ref('EntityShareContent'),
      images: a.ref('EntityImage').array(),
      assets: a.hasMany('Asset', 'entityId'),
      tags: a.string().array(),
      requiredEntitlements: a.string().array(),
      enforceEntitlementsAt: a.integer().default(0),
      order: a.integer().default(0),
      // This is the Course in the case of a Course Lesson or Course Chapter
      rootEntityId: a.id(),
      children: a.hasOne('EntityRelations', 'childId'),
      // The direct parent of this entity.  In the case of a Course Lesson that would be either a Chapter or a Course.
      parentId: a.id(),
      parent: a.belongsTo('EntityRelations', 'parentId'),
      socialProof: a.hasOne('SocialProof', 'entityId')
    })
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
    .disableOperations(['subscriptions'])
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
      id: a.string().required(),
      visibility: a.ref('EntityVisibility'),
      entityType: a.ref('EntityType').required(),
      rootEntityId: a.string(),
      description: a.string(),
      liveState: a.ref('EntityLiveState'),
      startTime: a.datetime(),
      duration: a.float(),
      title: a.string().required(),
      parentId: a.string(),
      order: a.integer(),
      updatedAt: a.datetime(),
      publishAt: a.date(),
      validUntil: a.datetime(),
      redirectId: a.string(),
      tags: a.string().array(),
      requiredEntitlements: a.string().array(),
      enforceEntitlementsAt: a.integer()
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
   * @param {boolean} [args.autocomplete] - Whether to give autocompletion in results.
   * @param {array} [args.userEntitlements] - List of the user's active entitlements.
   */
  searchEntities: a
    .query()
    .arguments({
      query: a.string().required(),
      pageSize: a.integer(),
      pageStart: a.integer(),
      enableSuggestions: a.boolean(),
      enableAutocomplete: a.boolean(),
      userEntitlements: a.string().array()
    })
    .returns(a.ref('searchResults'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'EntityHttpDataSource',
        entry: '../resolvers/search-entities.js'
      })
    ),
  /**
   * BrowseEntities provides access to all entities by using OpenSearch under the hood
   * to power various list queries. This supports paginated requests for usage on Learn.
   *
   * @param [entityType] - The type of entity to search for (e.g., 'course', 'replay'). Optional.
   * @param [liveState] - The state of the entity to filter by, such as 'LIVE' or 'RECORDED'. Optional.
   * @param [pageSize=1] - The number of results to return per page for pagination. Optional, defaults to 1.
   * @param [pageStart=0] - The starting point (offset) for paginated results. Optional, defaults to 0.
   * @param [sortField] - The field by which the results should be sorted (e.g., 'startTime'). Optional.
   * @param [sortDirection] - The direction to sort the results, either 'asc' (ascending) or 'desc' (descending). Optional.
   * @param [userEntitlements] - List of the user's active entitlements.
   *
   * @returns A paginated list of entities with the applied filters and sorting criteria.
   */
  browseEntities: a
    .query()
    .arguments({
      entityType: a.string(),
      liveState: a.string(),
      tags: a.string().array(),
      pageSize: a.integer(),
      pageStart: a.integer(),
      sortField: a.string(),
      sortDirection: a.string(),
      userEntitlements: a.string().array()
    })
    .returns(a.ref('searchResults'))
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'EntityHttpDataSource',
        entry: '../resolvers/browse-entities.js'
      })
    ),
  RecommendedItem: a.customType({
    createdAt: a.datetime(),
    images: a.ref('EntityImage').array(),
    id: a.string().required(),
    visibility: a.ref('EntityVisibility'),
    entityType: a.ref('EntityType').required(),
    rootEntityId: a.string(),
    description: a.string(),
    liveState: a.ref('EntityLiveState'),
    startTime: a.datetime(),
    duration: a.float(),
    title: a.string().required(),
    parentId: a.string(),
    order: a.integer(),
    updatedAt: a.datetime(),
    publishAt: a.date(),
    validUntil: a.datetime(),
    redirectId: a.string(),
    tags: a.string().array(),
    requiredEntitlements: a.string().array(),
    enforceEntitlementsAt: a.integer()
  }),
  RecommendedResult: a.customType({
    items: a.ref('RecommendedItem').array(),
    recommendationId: a.string()
  }),
  getRecommendations: a
    .query()
    .arguments({
      recommenderType: a.enum([
        'BECAUSE_YOU_WATCHED_X',
        'MORE_LIKE_X',
        'MOST_POPULAR',
        'TRENDING_NOW',
        'TOP_PICKS'
      ]),
      entityTypes: a.string().array(),
      itemId: a.string(),
      numResults: a.integer()
    })
    .returns(a.ref('RecommendedResult').required())
    .handler(a.handler.function(getRecommendationsHandler))
    .authorization((allow) => [allow.authenticated()])
};
