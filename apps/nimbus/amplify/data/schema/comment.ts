import { a } from '@aws-amplify/backend';
import {
  getCommunityFeedHandler,
  hasNewFeedItems
} from '../../functions/queries/community/resource';

export const commentSchema = {
  CommentVisibility: a.enum(['VISIBLE', 'HIDDEN']),
  Comment: a
    .model({
      id: a.id(),
      content: a.string().required(),
      visibility: a.ref('CommentVisibility').required(),
      threadId: a.string().required(),
      parentId: a.id().required(),
      parentType: a.enum([
        'ENTITY',
        'JOURNAL',
        'CHECKLIST',
        'COMMENT',
        'COMMUNITY_CHAT'
      ]),
      type: a.enum(['COMMENT', 'REPLY']),
      // Indicates if the comment is pinned
      pinnedState: a.enum(['PINNED', 'UNPINNED']),
      // Add versioning for appsync level transaction
      version: a.integer().default(1),
      isEdited: a.boolean().default(false),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete']),
          allow.authenticated().to(['read'])
        ]),
      author: a.belongsTo('UserProfile', 'owner'),
      likesCount: a.integer().default(0),
      likes: a.hasMany('CommentLike', 'commentId'),
      commentsCount: a.integer().default(0),
      replies: a.hasMany('Comment', 'parentId'),
      parent: a.belongsTo('Comment', 'parentId'),
      createdAt: a.datetime().required(),
      images: a.ref('CdnImage').array()
    })
    .secondaryIndexes((index) => [
      index('type')
        // Order of keys is important
        // For query on combined key, parentId is required, createdAt is optional
        // Can be queried using `beginsWith` operator with parentId = $parentId, createdAt: ""
        // Only works when createdAt is the last sort key
        .sortKeys(['parentId', 'createdAt'])
        .name('byType')
        .queryField('listCommentByType'),
      index('threadId').sortKeys(['parentId', 'createdAt']),
      index('threadId').sortKeys(['pinnedState', 'createdAt'])
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ]),

  /**
   * Custom type representing an item in the community feed.
   * Combines minimal entity data with comment content and social proof.
   */
  CommunityItem: a.customType({
    // Author information
    authorId: a.id(),
    displayName: a.string(),
    profileImage: a.customType({
      url: a.url(),
      cdnId: a.id(),
      width: a.integer(),
      height: a.integer()
    }),
    // If the comment is for an entity the following info will be provided
    entityInfo: a.customType({
      entityId: a.string(),
      entityType: a.string(),
      images: a.ref('EntityImage').array(),
      rootEntityId: a.string(),
      description: a.string(),
      liveState: a.ref('EntityLiveState'),
      startTime: a.datetime(),
      duration: a.float(),
      title: a.string()
    }),
    commentId: a.id().required(),
    content: a.string(),
    parentId: a.id(),
    parentType: a.enum(['ENTITY', 'JOURNAL', 'CHECKLIST', 'COMMENT']),
    /** Indicates if the comment is pinned. */
    pinnedState: a.enum(['PINNED', 'UNPINNED']),
    createdAt: a.datetime().required(),
    likesCount: a.integer(),
    commentsCount: a.integer()
  }),

  /**
   * The response type returned by the `getCommunityFeed` query.
   */
  CommunityFeedResponse: a.customType({
    /** Interaction identifier for tracking purposes. */
    interactionId: a.string(),
    /** Token used for pagination to fetch the next set of results. */
    nextToken: a.string(),
    /** A list of community feed items. */
    items: a.ref('CommunityItem').array()
  }),

  /**
   * Query to retrieve the community feed.
   *
   * @query getCommunityFeed
   * @param {string} feedType - The type of feed to retrieve. Possible values:
   *   - 'LATEST': Fetch the most recent items.
   *   - 'FYP': Fetch items for the "For You Page" (future implementation).
   * @param {number} limit - The maximum number of items to return.
   * @param {string} nextToken - Token for pagination to retrieve the next set of results.
   * @param {DateTime} since - Fetch feed items created before this datetime, nextToken is ignored if specified.
   * @returns {CommunityFeedResponse} The response containing feed items and pagination info.
   */
  getCommunityFeed: a
    .query()
    .arguments({
      feedType: a.enum(['LATEST', 'FYP']),
      limit: a.integer(),
      nextToken: a.string(),
      since: a.datetime()
    })
    .returns(a.ref('CommunityFeedResponse').required())
    .handler(a.handler.function(getCommunityFeedHandler))
    .authorization((allow) => [allow.authenticated()]),
  HasNewFeedItemsResponse: a.customType({
    numItems: a.integer()
  }),

  /**
   * Utility function that can be used to see if there are new comments in the feed.
   *
   * @query hasNewFeedItems
   * @param {string} feedType - The type of feed to retrieve. Possible values:
   *   - 'LATEST': Fetch the most recent items.
   *   - 'FYP': Fetch items for the "For You Page" (future implementation).
   * @param {DateTime} since - The last time the user has a feeditem, this is intented only for refresh cases and not a long time in the past.
   * @returns {integer} The approximate new items in the feed.
   */
  hasNewFeedItems: a
    .query()
    .arguments({
      feedType: a.enum(['LATEST', 'FYP']),
      since: a.datetime()
    })
    .returns(a.ref('HasNewFeedItemsResponse'))
    .handler(a.handler.function(hasNewFeedItems))
    .authorization((allow) => [allow.authenticated()])
};
