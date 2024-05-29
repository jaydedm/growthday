import { a } from "@aws-amplify/backend";

export const commentSchema = {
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
        .authorization((allow) => [
          allow.owner().to(["create", "read", "delete"]),
        ]),
      author: a.belongsTo("UserProfile", "owner"),
      commentVisibility: a.ref("CommentVisibility"), // @default(value: "VISIBLE")
      entityId: a.id(),
      commentParentId: a.id(),
      replies: a.hasMany("Comment", "commentParentId"),
      parent: a.belongsTo("Comment", "commentParentId"),
      createdAt: a.datetime().required(),
    })
    .secondaryIndexes((index) => [index("entityId").sortKeys(["createdAt"])])
    .authorization((allow) => [
      allow.guest().to(["read"]),
      allow.publicApiKey().to(["read"]),
      allow.authenticated().to(["read"]),
      allow.group("content"),
      allow.owner(),
    ]),
};
