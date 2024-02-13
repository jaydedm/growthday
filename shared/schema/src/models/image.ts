import { a } from "@aws-amplify/backend";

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
