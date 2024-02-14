import { a } from "@aws-amplify/backend";

// MediaType is expected to be a known string enum like
// enum(["DAILYFIRE", "REPLAY", "FEATURED_VIDEO"]),
// TODO(neal): Can't get enums to string in identifiers
export const MediaModel = a
  .model({
    slugId: a.string().required(),
    mediaType: a.string().required(),
    category: a.string(),
    description: a.string(),
    duration: a.integer(),
    images: a.hasMany("Image"),
    playbackContent: a.hasMany("Asset"),
    publishAt: a.date().required(),
    rewardCoinCount: a.integer().default(0),
    shareContent: a.hasOne("Share"),
    subtitle: a.string(),
    tags: a.manyToMany("ContentTag", { relationName: "MediaTags" }),
    title: a.string().required(),
    validUntil: a.date(),
    mediaVisibility: a.enum(["PUBLIC", "PRIVATE", "UNLISTED"]),
    comments: a.hasMany("Comment")
  })
  .identifier(["mediaType", "slugId"])
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.private().to(["read"])
  ]);

export const MediaUserModel = a
  .model({
    media: a.hasOne("Media"),
    notes: a.hasOne("Note"),
    progress: a.customType({
      isComplete: a.boolean(),
      completeDate: a.date(),
      percentage: a.float()
    })
  })
  .authorization([a.allow.owner()]);
