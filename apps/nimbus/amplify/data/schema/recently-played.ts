import { a } from '@aws-amplify/backend';

export const recentlyPlayedSchema = {
  RecentlyPlayedChild: a.customType({
    lastPlayedAt: a.datetime().required(),
    playbackPercentage: a.float().required(),
    entityId: a.id(),
    completeTime: a.datetime()
  }),
  RecentlyPlayed: a
    .model({
      entityId: a.id().required(),
      entityType: a.ref('EntityType').required(),
      lastPlayedAt: a.datetime().required(),
      playbackPercentage: a.float().required(),
      completeTime: a.datetime(),
      children: a.ref('RecentlyPlayedChild').array(),
      images: a.ref('EntityImage').array(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ])
    })
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['lastPlayedAt']),
      index('owner').sortKeys(['entityId'])
    ])
    .authorization((allow) => [allow.owner()])
};
