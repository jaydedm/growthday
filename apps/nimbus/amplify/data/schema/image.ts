import { a } from "@aws-amplify/backend";

export const imageSchema = a.schema({
  ImageType: a.enum([
    "BACKGROUND",
    "BANNER",
    "LANDSCAPE",
    "PORTRAIT",
    "THUMBNAIL",
    "TITLE",
  ]),
  Image: a
    .model({
      height: a.integer(),
      width: a.integer(),
      imageType: a.ref("ImageType").required(),
      url: a.url().required(),
      // entityId: a.id(),
      // entity: a.belongsTo("Entity", "entityId"),
      // shareContentId: a.id(),
      // shareContent: a.belongsTo("ShareContent", "shareContentId"),
      // userProfileId: a.id(),
      // userProfile: a.belongsTo("UserProfile", "userProfileId"),
    })
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
      allow.owner(),
    ]),
});
