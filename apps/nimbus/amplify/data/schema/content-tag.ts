import { a } from "@aws-amplify/backend";

export const contentTagSchema = a.schema({
  EntityContentTag: a
    .model({
      entityId: a.id().required(),
      contentTagId: a.id().required(),
      entity: a.belongsTo("Entity", "entityId"),
      contentTag: a.belongsTo("ContentTag", "contentTagId"),
    })
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
    ]),
  ContentTag: a
    .model({
      name: a.string().required(),
      entities: a.hasMany("EntityContentTag", "contentTagId"),
    })
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
    ]),
});
