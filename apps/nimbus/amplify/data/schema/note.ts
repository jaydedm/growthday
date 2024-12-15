import { a } from '@aws-amplify/backend';

export const noteSchema = {
  /**
   * Represents a user-owned note. There should only be one note per parent model.
   *
   * The IDs for the note guarantee uniqueness. The IDs should be set as follows:
   *
   * - ENTITY:
   *    - `parentId = entity.slugId`
   *    - `parentType = ENTITY`
   *    - `entityId = entity.slugId`
   *    - `entityType = entity.entityType`
   * - MEETUP:
   *    - `parentId = meetup.slugId`
   *    - `parentType = MEETUP`
   *    - `entityId = ""`
   *    - `entityType = ""`
   * - CHALLENGE_PROGRESS:
   *    - `parentId = progress.id`
   *    - `parentType = CHALLENGE_PROGRESS`
   *    - `entityId = challenge.slugId`
   *    - `entityType = "CHALLENGE"`
   *
   * Fields:
   * - parentId: The ID of the parent entity (required).
   * - parentType: The type of the parent entity (one of 'ENTITY', 'MEETUP', 'CHALLENGE_PROGRESS').
   * - entityId: The ID of the associated entity. This may be required based on the parent type (for example, empty for MEETUP).
   * - entityType: Reference to the entity type, providing context to the parent (e.g., ENTITY or CHALLENGE).
   * - content: The content of the note (required).
   * - pinnedState: The pin state of the note (can be 'PINNED' or 'UNPINNED').
   * - createdAt: The timestamp when the note was created.
   * - owner: The owner of the note, with authorization rules for CRUD operations.
   *
   * Identifier:
   * - A unique identifier is composed of the combination of `owner`, `parentId`, and `entityId`.
   */
  Note: a
    .model({
      parentId: a.id().required(),
      parentType: a.enum(['ENTITY', 'MEETUP', 'CHALLENGE_PROGRESS']),
      entityId: a.string().required(),
      entityType: a.ref('EntityType'),
      content: a.string().required(),
      pinnedState: a.enum(['PINNED', 'UNPINNED']),
      createdAt: a.datetime(),
      owner: a
        .string()
        .required()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete'])
        ])
    })
    .disableOperations(['subscriptions', 'list'])
    .identifier(['owner', 'parentId', 'entityId'])
    .secondaryIndexes((index) => [
      index('owner').sortKeys(['createdAt']).queryField('listNotesByOwner'),
      index('owner').sortKeys(['pinnedState'])
    ])
    .authorization((allow) => [allow.owner()]),
  /**
   * A query for searching notes.
   *
   * Arguments:
   * - query: The search query string.
   * - entityType: An array of entity types to filter the search.
   * - parentType: An array of parent types to filter the search.
   * - pinned: If true, return only pinned Notes, If false, return only unpinned notes.
   * - sortFields: An array of fields to sort the search results.
   * - sortDirections: An array of sorting directions for the sortFields.
   * - from: The starting point for pagination.
   * - size: The number of results to return (pagination size).
   *
   * Returns:
   * - An array of Note objects that match the search criteria.
   */
  searchNotes: a
    .query()
    .arguments({
      query: a.string(),
      entityType: a.string().array(),
      parentType: a.string().array(),
      pinnedState: a.enum(['PINNED', 'UNPINNED']),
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
