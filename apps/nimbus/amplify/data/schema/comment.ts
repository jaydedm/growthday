import { a } from "@aws-amplify/backend";

export const commentSchema = a.schema({
  CommentVisibility: a.enum(["VISIBLE", "HIDDEN"]),
  Comment: a
    .model({
      content: a.string().required(),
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
        .hasMany("CommentLike", "commentId")
        .authorization((allow) => [
          allow.guest().to(["read"]),
          allow.publicApiKey().to(["read"]),

          allow.authenticated(),
          allow.owner(),
        ]),
      owner: a
        .string()
        .authorization((allow) => [allow.owner().to(["read", "delete"])]),
      author: a.belongsTo("UserProfile", "owner"),
      commentVisibility: a.ref("CommentVisibility"), // @default(value: "VISIBLE")
      entity: a.belongsTo("Entity", "entityId"),
      entityId: a.id(),
      commentParentId: a.id(),
      replies: a.hasMany("Comment", "commentParentId"),
      parent: a.belongsTo("Comment", "commentParentId"),
      createdAt: a.datetime(),
    })
    .secondaryIndexes((index) => [
      index("entityId")
        .queryField("commentsByEntityId")
        .sortKeys(["createdAt"])
        .name("commentsByEntityId"),
    ])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),

      allow.group("content"),
      allow.owner(),
    ]),
});
