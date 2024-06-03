import { a } from "@aws-amplify/backend";

export const recentlyPlayedSchema = {
  RecentlyPlayedChild: a.customType({
    lastPlayedAt: a.datetime().required(),
    playbackPercentage: a.float().required(),
    entityId: a.id(),
  }),
  RecentlyPlayed: a
    .model({
      lastPlayedAt: a.datetime().required(),
      playbackPercentage: a.float().required(),
      children: a.ref("RecentlyPlayedChild").array(),
      entityType: a.ref("EntityType").required(),
      images: a.ref("EntityImage").array().required(),
      entityId: a.id().required(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(["create", "read", "delete"]),
        ]),
    })
    .secondaryIndexes((index) => [
      index("entityId"),
      index("owner").sortKeys(["lastPlayedAt"]),
    ])
    .authorization((allow) => [allow.owner()]),
};
