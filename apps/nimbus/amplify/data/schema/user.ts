import { a } from '@aws-amplify/backend';
import { sendViewHeartbeatHandler } from '../../functions/mutations/send-view-heartbeat.ts/resource';

export const userSchema = {
  SocialMediaLinks: a.customType({
    // Keep social media handles
    // And let clients handle navigation
    x: a.string(),
    linkedin: a.string(),
    facebook: a.string(),
    instagram: a.string(),
    website: a.string()
  }),
  EntityLike: a
    .model({
      entityId: a.id().required(),
      userProfileId: a.id().required(),
      socialProof: a.belongsTo('SocialProof', 'entityId'),
      userProfile: a.belongsTo('UserProfile', 'userProfileId')
    })
    .secondaryIndexes((index) => [
      // It should be possible to check if a user like a certain post by entityId and userProfileId
      // Hence combined index with has key entityId and sort key on userProfileId
      index('entityId').sortKeys(['userProfileId']),
      index('userProfileId')
    ])
    .disableOperations(['subscriptions', 'list'])
    .authorization((allow) => [
      allow.authenticated().to(['read']),

      allow.group('content'),
      allow.owner()
    ]),
  CommentLike: a
    .model({
      commentId: a.id().required(),
      // The threadId of the comment.  Added to allow a single List Query to retrieve all
      // Likes from a user for the thread
      threadId: a.string().required(),
      userProfileId: a.id().required(),
      comment: a.belongsTo('Comment', 'commentId'),
      userProfile: a.belongsTo('UserProfile', 'userProfileId')
    })
    .disableOperations(['subscriptions', 'list'])
    .secondaryIndexes((index) => [
      // Add a composite key on comment like based on comment ID and userProfile ID
      // So that model can be queried to check if a user has likes a comment
      index('commentId').sortKeys(['userProfileId']),
      index('userProfileId').sortKeys(['threadId'])
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),

      allow.group('content'),
      allow.owner()
    ]),
  ActiveViewSession: a
    .model({
      id: a.id().required(),
      entityId: a.id().required(),
      userProfileId: a.id().required(),
      userProfile: a.belongsTo('UserProfile', 'userProfileId'),
      socialProof: a.belongsTo('SocialProof', 'entityId'),
      heartbeatCount: a.integer().required().default(0),
      createdAt: a.datetime().required(),
      updatedAt: a.datetime().required()
    })
    .secondaryIndexes((index) => [
      // Get active sessions sorted by last update.
      index('entityId').sortKeys(['updatedAt']),
      // Get all Active sessions by user
      index('userProfileId')
    ])
    .disableOperations(['subscriptions'])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.group('content'),
      allow.owner()
    ]),
  sendViewHeartbeat: a
    .mutation()
    .arguments({
      entityId: a.id().required(),
      sessionId: a.id()
    })
    .returns(
      a.customType({
        sessionId: a.id(),
        heartbeatCount: a.integer(),
        updatedAt: a.datetime()
      })
    )
    .handler(a.handler.function(sendViewHeartbeatHandler))
    .authorization((allow) => [allow.authenticated()]),
  EventRsvp: a
    .model({
      parentId: a.id().required(),
      parentType: a.enum(['EVENT', 'MEETUP']),
      eventStartTime: a.datetime().required(),
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.authenticated().to(['read']),
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.group('content'),
          allow.owner()
        ]),
      /* Has the same value as owner, must be separate since fields
           used in belongsTo relationships can't be used in identifiers */
      userProfileId: a
        .id()
        .required()
        .authorization((allow) => [
          allow.authenticated().to(['read']),
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.group('content'),
          allow.owner()
        ]),
      userProfile: a.belongsTo('UserProfile', 'userProfileId'),
      /* Has the same value as parent ID, must be separate since fields
         used in belongsTo relationships can't be used in identifiers */
      socialProofId: a
        .id()
        .authorization((allow) => [
          allow.authenticated().to(['read']),
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.group('content'),
          allow.owner()
        ]),
      socialProof: a.belongsTo('SocialProof', 'socialProofId'),
      /* Has the same value as parent ID, must be separate since fields
         used in belongsTo relationships can't be used in identifiers */
      meetupId: a
        .id()
        .authorization((allow) => [
          allow.authenticated().to(['read']),
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.group('content'),
          allow.owner()
        ]),
      meetup: a.belongsTo('Meetup', 'meetupId'),
      createdAt: a.datetime().required()
    })
    .disableOperations(['subscriptions', 'list'])
    .identifier(['owner', 'parentId'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['parentType', 'eventStartTime', 'createdAt'])
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.group('content'),
      allow.owner()
    ]),
  UserAttributes: a.customType({
    intents: a.string().array(),
    surveyCustCategory: a.enum([
      'ENTREPRENEUR',
      'EMPLOYEE',
      'STUDENT',
      'EXECUTIVE',
      'OTHER'
    ]),
    surveyInterests: a.string().array()
  }),
  UserProfile: a
    .model({
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          // This field must be readable by other roles
          // To allow for relationships. Otherwise the schema doesn't build
          allow.authenticated().to(['read']),
          allow.group('content'),
          allow.owner().to(['read', 'create'])
        ]),
      displayName: a.string(),
      bio: a.string(),
      totalCoinsCount: a.integer().default(0),
      profileImage: a.ref('CdnImage'),
      cover: a.ref('CdnImage'),
      publicProfileId: a.string().required(),
      badges: a.customType({
        growthday: a.boolean(),
        ultra: a.boolean(),
        chpc: a.boolean()
      }),
      attributes: a
        .ref('UserAttributes')
        .authorization((allow) => [allow.owner()]),
      socialMediaLinks: a.ref('SocialMediaLinks'),
      entityLikes: a.hasMany('EntityLike', 'userProfileId'),
      commentLikes: a.hasMany('CommentLike', 'userProfileId'),
      comments: a.hasMany('Comment', 'owner'),
      messages: a.hasMany('Message', 'owner'),
      activeViewSessions: a.hasMany('ActiveViewSession', 'userProfileId'),
      rsvps: a.hasMany('EventRsvp', 'userProfileId'),
      leaderboards: a.hasMany('Leaderboard', 'userProfileId'),
      meetups: a.hasMany('Meetup', 'owner'),
      certificates: a.hasMany('CourseCertificate', 'userProfileId'),
      createdAt: a.datetime()
    })
    .disableOperations(['subscriptions', 'list'])
    .identifier(['owner'])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
    .secondaryIndexes((index) => [index('publicProfileId')]),
  UserExternalIdentifier: a
    .model({
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.group('content'),
          allow.owner().to(['read', 'create'])
        ]),
      type: a.enum([
        'UUID',
        'EMAIL',
        'STRIPE_GROWTHDAYINC',
        'STRIPE_GROWTHDAY',
        'KAJABI',
        'FIRST_PROMOTER'
      ]),
      externalIdentifier: a.string().required()
    })
    .disableOperations(['subscriptions', 'list'])
    .identifier(['owner', 'externalIdentifier'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['type']),
      index('externalIdentifier')
    ])
    .authorization((allow) => [allow.group('content'), allow.owner()])
};
