import { a } from "@aws-amplify/backend";

export const recentPlayedSchema = a.schema({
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
      entityType: a.string().required(),
      entityId: a.id().required(),
      owner: a
        .string()
        .authorization((allow) => [allow.owner().to(["read", "delete"])]),
    })
    .identifier(["entityId"])
    .secondaryIndexes((index) => [index("owner").sortKeys(["lastPlayedAt"])])
    .authorization((allow) => [allow.owner()]),
});
