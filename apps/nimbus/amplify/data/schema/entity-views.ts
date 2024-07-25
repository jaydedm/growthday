import { a } from '@aws-amplify/backend';
import { sendEntityViewHeartbeat } from '../../functions/mutations/entity-views/resource';

/**
 * Schema for tracking live viewers of an Entity.
 *
 * This is primarily intent is to track the active view sessions for a Live Event.
 */
export const EntityViewSchema = {
  EntityViews: a
    .model({
      entityId: a.id().required(),
      // Versioning used for transactional updates
      version: a.integer().default(1),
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
      sessions: a.hasMany('ViewSession', 'entityId')
    })
    .identifier(['entityId'])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['create', 'read', 'update']),
      allow.group('content')
    ]),
  ViewSession: a
    .model({
      entityId: a.id().required(),
      userProfileId: a.id().required(),
      joinTime: a.datetime().required(),
      lastHeartbeat: a.datetime().required(),
      leaveTime: a.datetime(),
      entityView: a.belongsTo('EntityViews', 'entityId')
    })
    .secondaryIndexes((index) => [
      // It should be possible to check if a user has a current viewer record for an entity.
      index('entityId').sortKeys(['userProfileId']),
      index('userProfileId')
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
};
