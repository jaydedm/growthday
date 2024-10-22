import { a } from '@aws-amplify/backend';

/**
 * Schema for social proof - likes, comments and shares count
 * Can be linked to any type of content - entity, comment, journal entry etc
 */
export const socialProofSchema = {
  SocialProof: a
    .model({
      parentId: a.id().required(),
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
      joinCount: a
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
      viewerCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.group('content'),
          allow.owner()
        ]),
      rsvpCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.group('content'),
          allow.owner()
        ]),
      entityLikes: a.hasMany('EntityLike', 'entityId'),
      commentLikes: a.hasMany('CommentLike', 'commentId'),
      viewSessions: a.hasMany('ActiveViewSession', 'entityId'),
      // rsvps: a.hasMany('EventRSVP', 'socialProofId'),
      // Same as parent ID
      // iOS SDK does not permit belongs to on a identifier
      meetupId: a.id(),
      meetup: a.belongsTo('Meetup', 'meetupId')
    })
    .identifier(['parentId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['create', 'read', 'update']),
      allow.group('content')
    ])
};
