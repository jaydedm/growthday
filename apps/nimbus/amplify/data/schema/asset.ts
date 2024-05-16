import { a } from "@aws-amplify/backend";

export const assetSchema = a.schema({
  AssetType: a.enum([
    "AUDIO_URL",
    "PDF_URL",
    "VIDEO_URL",
    "VIMEO_ID",
    "WISTIA_ID",
    "YOUTUBE_ID",
  ]),
  Asset: a
    .model({
      locator: a.string().required(),
      title: a.string(),
      assetType: a.ref("AssetType").required(),
      // entityId: a.id(),
      // entity: a.belongsTo("Entity", "entityId"),
    })
    // .secondaryIndexes((index) => [
    //   index("entityId").queryField("assetsByEntityId").name("assetsByEntityId"),
    // ])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
    ]),
});
