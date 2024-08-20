import { a } from '@aws-amplify/backend';

export const noteSchema = {
  Note: a
    .model({
      content: a.string().required(),
      pinned: a.boolean().required().default(false),
      entityPosition: a.integer(),
      entityType: a.ref('EntityType').required(),
      entityId: a.id().required(),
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

      index('entityId').sortKeys(['entityPosition'])
    ])
    .authorization((allow) => [allow.owner()])
  // searchNotes: a
  //   .query()
  //   .arguments({
  //     query: a.string(),
  //     entityType: a.string().array(),
  //     fields: a.string().array(),
  //     sortFields: a.string().array(),
  //     sortDirections: a.string().array(),
  //     from: a.integer(),
  //     size: a.integer()
  //   })
  //   .returns(a.ref('Note').required().array().required())
  //   .authorization((allow) => [allow.authenticated()])
  //   .handler(
  //     a.handler.custom({
  //       dataSource: 'NoteHttpDataSource',
  //       entry: '../resolvers/search-notes.js'
  //     })
  //   )
};
