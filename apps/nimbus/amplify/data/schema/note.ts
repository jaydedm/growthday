import { a } from '@aws-amplify/backend';

export const noteSchema = {
  Note: a
    .model({
      content: a.string().required(),
      pinned: a.boolean().required().default(false),
      entityPosition: a.integer(),
      parentType: a.enum(['ENTITY', 'MEETUP']),
      parentId: a.id(),
      entityId: a.id().required(),
      entityType: a.ref('EntityType'),
      createdAt: a.datetime().required(),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'update', 'delete'])
        ])
    })
    .secondaryIndexes((index) => [
      index('owner')
        .sortKeys(['createdAt'])
        .name('byOwner')
        .queryField('listNotesByOwner'),

      index('entityId')
        .sortKeys(['createdAt'])
        .name('byEntityId')
        .queryField('listNotesByEntityId'),

      index('parentId')
        .sortKeys(['createdAt'])
        .name('byParentId')
        .queryField('listNotesByParentId'),

      index('parentId').sortKeys(['entityPosition'])
    ])
    .authorization((allow) => [allow.owner()]),
  searchNotes: a
    .query()
    .arguments({
      query: a.string(),
      entityType: a.string().array(),
      parentType: a.string().array(),
      pinned: a.string().array(),
      sortFields: a.string().array(),
      sortDirections: a.string().array(),
      from: a.integer(),
      size: a.integer()
    })
    .returns(a.ref('Note').required().array().required())
    .authorization((allow) => [allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: 'NoteHttpDataSource',
        entry: '../resolvers/search-notes.js'
      })
    )
};
