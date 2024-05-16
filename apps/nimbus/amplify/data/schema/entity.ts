import { a } from "@aws-amplify/backend";

export const entitySchema = a.schema({
  EntityVisibility: a.enum(["PUBLIC", "PRIVATE", "UNLISTED"]),
  EntityType: a.enum([
    "DAILYFIRE",
    "REPLAY",
    "FEATURED_VIDEO",
    "COURSE_LESSON",
    "COURSE_CHAPTER",
    "COURSE",
  ]),
  Entity: a
    .model({
      entityType: a.ref("EntityType").required(),
      slugId: a.string().required(),
      title: a.string().required(),
      description: a.string(),
      publishAt: a.date(),
      validUntil: a.date(),
      entityVisibility: a.ref("EntityVisibility"), // @default(value: "PUBLIC")
      shareContent: a.hasOne("ShareContent", "entityId"),
      images: a.hasMany("Image", "entityId"),
      playbackContents: a.hasMany("Asset", "entityId"),
      socialProof: a.hasOne("SocialProof", "entityId"),
      tags: a.hasMany("EntityContentTag", "entityId"),
      comments: a.hasMany("Comment", "entityId"),
      order: a.integer().default(0),
      entityParentId: a.id(),
      children: a.hasMany("Entity", "entityParentId"),
      parent: a.belongsTo("Entity", "entityParentId"),
    })
    .secondaryIndexes((index) => [
      index("slugId")
        .sortKeys(["order"])
        .queryField("entityBySlugId")
        .name("entityBySlugId"),
    ])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
    ]),
  SocialProof: a
    .model({
      entityId: a.id().required(),
      entity: a.belongsTo("Entity", "entityId"),
      likesCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(["read"]),
          allow.publicApiKey().to(["read"]),

          allow.authenticated(),
          allow.group("content"),
          allow.owner(),
        ]),
      likes: a
        .hasMany("EntityLike", "entityId")
        .authorization((allow) => [
          allow.guest().to(["read"]),
          allow.publicApiKey().to(["read"]),

          allow.authenticated(),
          allow.owner(),
        ]),
    })
    .identifier(["entityId"])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),

      allow.authenticated().to(["create", "read", "update"]),
      allow.group("content"),
    ]),
  searchEntities: a
    .query()
    .returns(a.ref("Entity").array())
    .handler(
      a.handler.custom({
        entry: "../resolvers/search-entity-resolver.js",
        dataSource: "osDataSource",
      }),
    )
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()]),
});
