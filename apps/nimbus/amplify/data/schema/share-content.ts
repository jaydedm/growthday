import { a } from "@aws-amplify/backend";

export const shareContentSchema = a.schema({
  ShareContent: a
    .model({
      title: a.string().required(),
      description: a.string().required(),
      // images: a.hasMany("Image", "shareContentId"),
      // entityId: a.id(),
      // entity: a.belongsTo("Entity", "entityId"),
    })
    // .secondaryIndexes((index) => [
    //   index("entityId")
    //     .queryField("sharedContentByEntityId")
    //     .name("sharedContentByEntityId"),
    // ])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
    ]),
});
