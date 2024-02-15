import { a } from "@aws-amplify/backend";

export const CommentModel = a
  .model({
    content: a.string().required(),
    author: a.belongsTo("UserProfile"),
    likes: a.hasMany("UserProfile"),
    replies: a.hasMany("Comment"),
    commentVisibility: a.enum(["VISIBLE", "HIDDEN"])
  })
  .authorization([
    a.allow.owner(),
    a.allow.specificGroups(["content"]),
    a.allow.private().to(["read"])
  ]);
