import { a } from '@aws-amplify/backend';

export const commentSchema = {
  CommentVisibility: a.enum(['VISIBLE', 'HIDDEN']),
  Comment: a
    .model({
      id: a.id(),
      content: a.string().required(),
      // Add versioning for appsync level transaction
      version: a.integer().default(1),
      likesCount: a
        .integer()
        .default(0)
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.group('content'),
          allow.owner()
        ]),
      likes: a
        .hasMany('CommentLike', 'commentId')
        .authorization((allow) => [
          allow.guest().to(['read']),
          allow.publicApiKey().to(['read']),
          allow.authenticated(),
          allow.owner()
        ]),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ]),
      author: a.belongsTo('UserProfile', 'owner'),
      commentVisibility: a.ref('CommentVisibility'), // @default(value: "VISIBLE")
      entityId: a.id(),
      commentParentId: a.id(),
      replies: a.hasMany('Comment', 'commentParentId'),
      replyDepth: a.integer().required(),
      parent: a.belongsTo('Comment', 'commentParentId'),
      createdAt: a.datetime().required(),
      // Allow comment content to be redacted - useful when we don't want to delete the comment object
      // Needed for preserving replies for the client. Soft delete the comment
      deletedAt: a.datetime()
    })
    .secondaryIndexes((index) => [
      index('entityId').sortKeys(['replyDepth', 'createdAt']),
      // Allow fetching by parent ID for accurate pagination
      index('commentParentId').sortKeys(['createdAt'])
    ])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
};
