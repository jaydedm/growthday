import { a } from '@aws-amplify/backend';

export const chatSchema = {
  MessageType: a.enum(['TEXT', 'REACTION', 'SYSTEM']),
  Message: a
    .model({
      content: a.string().required(),
      // Non-visible content associated with the message type
      metadata: a.string(),
      roomId: a.id().required(),
      room: a.belongsTo('ChatRoom', 'roomId'),
      type: a.ref('MessageType').required(),
      isPinned: a.boolean().default(false),
      owner: a
        .string()
        .authorization((allow) => [
          allow.owner().to(['create', 'read', 'delete']),
          allow.authenticated().to(['read'])
        ]),
      authorId: a.belongsTo('UserProfile', 'owner'),
      createdAt: a.datetime().required()
    })
    .secondaryIndexes((index) => [
      index('roomId')
        .sortKeys(['createdAt'])
        .name('byRoom')
        .queryField('listMessagesByRoom')
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content'),
      allow.owner()
    ]),
  ChatRoom: a
    .model({
      id: a.id(),
      entityId: a.id().required(),
      messages: a.hasMany('Message', 'roomId'),
      bannedUsers: a.id().array(),
      moderators: a.id().array(),
      createdAt: a.datetime().required()
    })
    .secondaryIndexes((index) => [
      index('entityId')
        .sortKeys(['createdAt'])
        .name('byEntity')
        .queryField('listChatRoomsByEntity')
    ])
    .authorization((allow) => [
      allow.authenticated().to(['read']),
      allow.group('content')
    ])
};
