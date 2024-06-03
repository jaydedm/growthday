import { a } from "@aws-amplify/backend";

export const entitySchema = {
  EntityVisibility: a.enum(["PUBLIC", "PRIVATE", "UNLISTED"]),
  EntityType: a.enum([
    "DAILYFIRE",
    "REPLAY",
    "FEATURED_VIDEO",
    "COURSE_LESSON",
    "COURSE_CHAPTER",
    "COURSE",
  ]),
  EntityImageType: a.enum([
    "BACKGROUND",
    "BANNER",
    "LANDSCAPE",
    "PORTRAIT",
    "THUMBNAIL",
    "TITLE",
  ]),
  EntityImage: a.customType({
    height: a.integer(),
    width: a.integer(),
    imageType: a.ref("EntityImageType").required(),
    url: a.url().required(),
  }),
  EntityShareContent: a.customType({
    title: a.string().required(),
    description: a.string().required(),
    images: a.ref("EntityImage").array(),
  }),
  Entity: a
    .model({
      slugId: a.id().required(),
      entityType: a.ref("EntityType").required(),
      title: a.string().required(),
      description: a.string(),
      publishAt: a.date(),
      validUntil: a.date(),
      visibility: a.ref("EntityVisibility").required(),
      shareContent: a.ref("EntityShareContent"),
      images: a.ref("EntityImage").array(),
      assets: a.hasMany("Asset", "entityId"),
      tags: a.hasMany("EntityTag", "entityId"),
      order: a.integer().default(0),
      // ID of the root entity of a CourseLesson and Chapter
      rootSlugId: a.id(),
      children: a.hasOne("EntityRelations", "childId"),
      parentId: a.id(),
      parent: a.belongsTo("EntityRelations", "parentId"),
    })
    .identifier(["slugId"])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),
      allow.group("content"),
    ]),
  EntityRelations: a
    .model({
      childId: a.id().required(),
      entity: a.belongsTo("Entity", "childId"),
      entities: a.hasMany("Entity", "parentId"),
    })
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),
      allow.group("content"),
    ]),
  SocialProof: a
    .model({
      entityId: a.id().required(),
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
  EntityTag: a
    .model({
      entityId: a.id().required(),
      tagId: a.id().required(),
      entity: a.belongsTo("Entity", "entityId"),
      tag: a.belongsTo("Tag", "tagId"),
    })
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),
      allow.group("content"),
    ]),
  Tag: a
    .model({
      name: a.string().required(),
      entities: a.hasMany("EntityTag", "tagId"),
    })
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),
      allow.group("content"),
    ]),
  searchHitEntity: a.customType({
    _index: a.string(),
    _id: a.string(),
    _score: a.float(),
    _source: a.customType({
      createdAt: a.datetime(),
      images: a.ref("EntityImage").array(),
      slugId: a.string(),
      visibility: a.string(),
      entityType: a.string(),
      rootSlugId: a.string(),
      description: a.string(),
      title: a.string(),
      parentId: a.string(),
      order: a.integer(),
      updatedAt: a.datetime(),
      publishAt: a.datetime(),
      validUntil: a.datetime(),
    }),
  }),
  searchResults: a.customType({
    took: a.integer(),
    total: a.integer(),
    hits: a.ref("searchHitEntity").array(),
    suggest: a.string(),
  }),
  searchEntities: a
    .query()
    .arguments({
      query: a.string(),
      entityType: a.string().array(),
      fields: a.string().array(),
      sortFields: a.string().array(),
      sortDirections: a.string().array(),
      from: a.integer(),
      size: a.integer(),
    })
    .returns(a.ref("Entity").required().array().required())
    .authorization((allow) => [allow.publicApiKey(), allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: "EntityHttpDataSource",
        entry: "../resolvers/search-entities.js",
      })
    ),
};
