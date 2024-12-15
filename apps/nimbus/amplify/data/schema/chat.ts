import { a } from '@aws-amplify/backend';
import { addMessageHandler } from '../../functions/mutations/add-message/resource';

export const chatSchema = {
  MessageType: a.enum(['TEXT', 'REACTION', 'SYSTEM']),
  Message: a
    .model({
      content: a.string().required(),
      mediaPosition: a.integer().required(),
      // Non-visible content associated with the message type
      metadata: a.string(),
      roomId: a.id().required(),
      room: a.belongsTo('ChatRoom', 'roomId'),
      type: a.ref('MessageType').required(),
      pinnedState: a.enum(['PINNED', 'UNPINNED']),
      isEdited: a.boolean().default(false),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete']),
          allow.group('content'),
          allow.authenticated().to(['read'])
        ]),
      author: a.belongsTo('UserProfile', 'owner'),
      createdAt: a.datetime()
    })
    .disableOperations(['list'])
    .secondaryIndexes((index) => [
      index('roomId').sortKeys(['createdAt']),
      index('roomId').sortKeys(['mediaPosition']),
      index('roomId').sortKeys(['pinnedState'])
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner().to(['delete', 'update'])
    ]),
  ChatRoom: a
    .model({
      id: a.id(),
      entityId: a.id().required(),
      messages: a.hasMany('Message', 'roomId'),
      bannedUsers: a.id().array(),
      moderators: a.id().array(),
      createdAt: a.datetime()
    })
    .disableOperations(['delete', 'list'])
    .secondaryIndexes((index) => [
      index('entityId')
        .sortKeys(['createdAt'])
        .name('byEntity')
        .queryField('listChatRoomsByEntity')
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content')
    ]),
  addMessage: a
    .mutation()
    .arguments({
      roomId: a.id().required(),
      type: a.string().required(),
      content: a.string().required(),
      mediaPosition: a.integer().required(),
      metadata: a.string(),
      pinnedState: a.enum(['PINNED', 'UNPINNED'])
    })
    .returns(a.ref('Message'))
    .handler(a.handler.function(addMessageHandler))
    .authorization((allow) => [allow.authenticated()])
};
