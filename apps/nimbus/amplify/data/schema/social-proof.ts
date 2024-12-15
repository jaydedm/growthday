import { a } from '@aws-amplify/backend';

/**
 * Schema for social proof - likes, comments and shares count
 * This is now restricted to usage for Entities only!
 */
export const socialProofSchema = {
  SocialProof: a
    .model({
      // The parentId is the entityId.
      // This is renamed only for Mobile code generation.
      parentId: a.id().required(),
      entityId: a.id(),
      entity: a.belongsTo('Entity', 'entityId'),
      // Versioning used for transactional update to social proof via lambda
      version: a.integer().default(1),
      likesCount: a.integer().default(0),
      joinCount: a.integer().default(0),
      commentsCount: a.integer().default(0),
      sharesCount: a.integer().default(0),
      viewerCount: a.integer().default(0),
      rsvpCount: a.integer().default(0),
      entityLikes: a.hasMany('EntityLike', 'entityId'),
      viewSessions: a.hasMany('ActiveViewSession', 'entityId'),
      rsvps: a.hasMany('EventRsvp', 'socialProofId')
    })
    .disableOperations(['delete'])
    .identifier(['parentId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
};
