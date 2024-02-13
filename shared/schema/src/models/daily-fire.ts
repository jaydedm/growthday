import { a } from "@aws-amplify/backend";

export const DailyFireModel = a
  .model({
    category: a.string(),
    description: a.string(),
    duration: a.integer(),
    eligibility: a.hasOne("Eligibility"),
    images: a.hasMany("Image"),
    playbackContent: a.hasMany("Asset"),
    publishAt: a.date().required(),
    rewardCoinCount: a.integer().default(0),
    shareContent: a.hasOne("Share"),
    subtitle: a.string(),
    tags: a.hasMany("ContentTag"),
    title: a.string().required(),
    validUntil: a.date(),
    visibility: a.enum(["PUBLIC", "PRIVATE", "UNLISTED"]),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.private().to(["read"]),
  ]);
