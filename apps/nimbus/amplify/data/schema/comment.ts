import { a } from '@aws-amplify/backend';

export const commentSchema = {
  CommentVisibility: a.enum(['VISIBLE', 'HIDDEN']),
  Comment: a
    .model({
      id: a.id(),
      content: a.string().required(),
      parentId: a.id().required(),
      parentType: a.enum(['ENTITY', 'JOURNAL', 'CHECKLIST', 'COMMENT']),
      type: a.enum(['COMMENT', 'REPLY']),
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
      visibility: a.ref('CommentVisibility'), // @default(value: "VISIBLE")
      replies: a.hasMany('Comment', 'parentId'),
      parent: a.belongsTo('Comment', 'parentId'),
      createdAt: a.datetime().required(),
    })
    .secondaryIndexes((index) => [
      index('type').sortKeys(['createdAt', 'parentId']).name("byType").queryField("listCommentByType"),
    ])
    .authorization((allow) => [
      allow.guest().to(['read']),
      allow.publicApiKey().to(['read']),
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
};
