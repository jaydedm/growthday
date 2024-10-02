import { env } from '$amplify/env/add-message';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { GraphQLResult } from 'aws-amplify/api';
import { AppSyncIdentityCognito } from 'aws-lambda/trigger/appsync-resolver';
import type { Schema } from '../../../data/resource';
import { getEnvVarBySuffix } from '../../../utils/get-env-var-by-suffix';
import { appsyncClient } from '../../utils/appsync-client';
import { assertAuthValidation } from '../../utils/validations';
import { createMessage, getChatRoom } from './graphql';

const logger = new Logger({
  serviceName: 'AddMessageHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

const endpoint: string | undefined = getEnvVarBySuffix(
  env,
  'DATA_GRAPHQL_ENDPOINT'
);

type Message = Schema['Message']['type'];
type ChatRoom = Schema['ChatRoom']['type'];

/**
 * Lambda handler function for adding a message to a chat room.
 *
 * @param {any} event - The event object containing input arguments and identity.
 * @returns {Promise<Message | null | undefined>} - Returns the created message, or null if an error occurs.
 */
export const handler = async (
  event: any
): Promise<Message | null | undefined> => {
  const { roomId, type, content, mediaPosition, metadata } = event.arguments;

  if (!endpoint) {
    logger.error('Unable to find the GraphQL endpoint: ', process.env);
    return null;
  }

  try {
    // Validate the user's authentication.
    assertAuthValidation(event);
    const { sub } = event.identity as AppSyncIdentityCognito;

    // Fetch the chat room details.
    const chatRoom: ChatRoom = await fetchChatRoom(roomId, appsyncClient);

    // Check if the user is banned from the chat room.
    if (chatRoom.bannedUsers && chatRoom.bannedUsers.includes(sub)) {
      logger.error(
        `${sub} is banned. Message will not be added to ChatRoom ${roomId}`
      );
      return null;
    }

    // Create and return the new chat message.
    const message: Message = await createChatMessage(
      sub,
      content,
      mediaPosition,
      roomId,
      type,
      metadata ?? null,
      appsyncClient
    );

    logger.info('Message submitted successfully.');
    return message;
  } catch (error: unknown) {
    logger.error('An unknown error occurred', { error });
    return null;
  }
};

/**
 * Fetches a chat room by its ID using the provided AppSync client.
 *
 * @param {string} id - The ID of the chat room to fetch.
 * @param {any} appsyncClient - The AppSync client to use for the request.
 * @returns {Promise<ChatRoom>} - A promise that resolves to a ChatRoom object.
 * @throws {Error} - Throws an error if the chat room is not found.
 */
async function fetchChatRoom(
  id: string,
  appsyncClient: any
): Promise<ChatRoom> {
  const result = (await appsyncClient.graphql({
    query: getChatRoom,
    variables: { id }
  })) as GraphQLResult<{ getChatRoom: ChatRoom }>;

  logger.debug('Appsync Response: ', JSON.stringify(result));

  if (result.data?.getChatRoom) {
    return result.data.getChatRoom;
  } else {
    throw new Error(`ChatRoom ${id} was not found.`);
  }
}

/**
 * Creates a new chat message in the specified chat room using the provided AppSync client.
 *
 * @param {string} owner - Owner Id of the user calling mutation.
 * @param {string} content - The content of the message.
 * @param {string} roomId - The ID of the chat room.
 * @param {string} type - The type of message.
 * @param {integer} mediaPosition - The media position at the time of message.
 * @param {string | null} metadata - Optional metadata associated with the message.
 * @param {any} appsyncClient - The AppSync client to use for the request.
 * @returns {Promise<Message>} - A promise that resolves to the created Message object.
 * @throws {Error} - Throws an error if the message creation fails.
 */
async function createChatMessage(
  owner: string,
  content: string,
  mediaPosition: number,
  roomId: string,
  type: string,
  metadata: string | null,
  appsyncClient: any
): Promise<Message> {
  const result = (await appsyncClient.graphql({
    query: createMessage,
    variables: {
      owner,
      content,
      roomId,
      type,
      mediaPosition,
      metadata
    }
  })) as GraphQLResult<{ createMessage: Message }>;

  logger.debug('Appsync Response: ', JSON.stringify(result));

  if (result.data?.createMessage) {
    return result.data.createMessage;
  } else {
    throw new Error(
      result.errors?.[0]?.message ||
        'Unknown error occurred while creating message.'
    );
  }
}
