import { a } from "@aws-amplify/backend";
import * as SchemaTypes from './types'

// TODO: DELETE STACK -> CHANGE DAILY FIRE IDENTIFIER -> RECREATE STACK

export const AssetModel = a
  .model({
    locator: a.string().required(),
    title: a.string(),
    assetType: a.enum([
      "AUDIO_URL",
      "PDF_URL",
      "VIDEO_URL",
      "VIMEO_ID",
      "WISTIA_ID",
    ]),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);

export const ContentTagModel = a
  .model({
    name: a.string().required(),
    dailyFires: a.manyToMany('DailyFire', { relationName: 'DailyFireTags' }),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);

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

export const ImageModel = a
  .model({
    height: a.integer(),
    imageType: a.enum([
      "BACKGROUND",
      "BANNER",
      "LANDSCAPE",
      "PORTRAIT",
      "THUMBNAIL",
      "TITLE",
    ]),
    url: a.url().required(),
    width: a.integer(),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);

export const ShareModel = a
  .model({
    title: a.string().required(),
    description: a.string().required(),
    landscapeImage: a.hasOne("Image").required(),
    portraitImage: a.hasOne("Image").required(),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);

// export const EligibilityModel = a
//   .model({
//     isFree: a.boolean(),
//     isPurchased: a.boolean(),
//     isSubscribed: a.boolean(),
//     upsell: a.hasOne("Upsell"),
//   })
//   .authorization([
//     a.allow.specificGroups(["content"]),
//     a.allow.public().to(["read"]),
//   ]);

// export const UpsellModel = a
//   .model({
//     content: UpsellContentType,
//     upsellType: a.enum(["OFFER", "SUBSCRIPTION"]),
//     upsellId: a.id(),
//   })
//   .authorization([
//     a.allow.specificGroups(["content"]),
//     a.allow.public().to(["read"]),
//   ]);