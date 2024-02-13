import { a } from "@aws-amplify/backend";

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
