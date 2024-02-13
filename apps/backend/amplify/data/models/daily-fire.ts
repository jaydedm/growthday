import { a } from "@aws-amplify/backend";

export const DailyFireModel = a
  .model({
    category: a.string(),
    description: a.string(),
    duration: a.integer(),
    images: a.hasMany("Image"),
    playbackContent: a.hasMany("Asset"),
    publishAt: a.date().required(),
    rewardCoinCount: a.integer().default(0),
    shareContent: a.hasOne("Share"),
    subtitle: a.string(),
    tags: a.manyToMany("ContentTag", { relationName: "DailyFireTags" }),
    title: a.string().required(),
    validUntil: a.date(),
    visibility: a.enum(["PUBLIC", "PRIVATE", "UNLISTED"]),
  })
  .identifier(['publishAt'])
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.private().to(["read"]),
  ]);

  export const DailyFireProgressModel = a
  .model({
    dailyFire: a.hasOne("DailyFire"),
    isComplete: a.boolean().required().default(false),
    completeDate: a.date(),
    percentage: a.float(),
  })
  .authorization([a.allow.owner()]);