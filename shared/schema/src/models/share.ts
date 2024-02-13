import { a } from "@aws-amplify/backend";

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
