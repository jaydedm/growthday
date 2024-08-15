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
      // Indicates if the comment is pinned
      isPinned: a.boolean().default(false),
      // Add versioning for appsync level transaction
      version: a.integer().default(1),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete']),
          allow.authenticated().to(['read'])
        ]),
      author: a.belongsTo('UserProfile', 'owner'),
      visibility: a.ref('CommentVisibility'),
      replies: a.hasMany('Comment', 'parentId'),
      parent: a.belongsTo('Comment', 'parentId'),
      createdAt: a.datetime().required()
    })
    .secondaryIndexes((index) => [
      index('type')
        // Order of keys is important
        // For query on combined key, parentId is required, createdAt is optional
        // Can be queried using `beginsWith` operator with parentId = $parentId, createdAt: ""
        // Only works when createdAt is the last sort key
        .sortKeys(['parentId', 'createdAt'])
        .name('byType')
        .queryField('listCommentByType')
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ])
};
