import { a } from "@aws-amplify/backend";

export const ContentTagModel = a
  .model({
    name: a.string().required(),
  })
  .authorization([
    a.allow.specificGroups(["content"]),
    a.allow.public().to(["read"]),
  ]);
