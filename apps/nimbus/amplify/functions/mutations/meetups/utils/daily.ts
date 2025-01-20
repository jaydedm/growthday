import { Logger } from '@aws-lambda-powertools/logger';
import { getParametersByName } from '@aws-lambda-powertools/parameters/ssm';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import * as jwt from 'jsonwebtoken';
import { parametersPathToKey } from '../../../../utils/parameters-path-to-key';
import { CurrentUserPublicProfileSelectedSet } from '../graphql/graphql-queries';

dayjs.extend(duration);

const roomExpiryHours = 2;
const tokenExpiryMinutes = 15;

/**
 * Represents the structure of Daily parameters retrieved from AWS Systems Manager Parameter Store.
 */
export type DailyParameters = {
  /** The API key for accessing Daily services. Stored as secured string */
  'daily-api-key': string;
  /** The base URL for Daily API endpoints. Stored as plain string */
  'daily-api-url': string;
  /** The unique identifier for the Daily domain. Stored as secured string */
  'daily-domain-id': string;
};

/**
 * Retrieves Daily parameters from AWS Systems Manager Parameter Store.
 *
 * This function fetches the necessary parameters for interacting with Daily services.
 *
 * @returns {Promise<DailyParameters>} A promise that resolves to an object containing the Daily parameters.
 *
 * @example
 * const params = await getDailyParameters();
 * console.log(params['daily-api-key']);
 */
async function getDailyParameters() {
  const result = await getParametersByName({
    '/amplify/nimbus/function/daily-api-key': { decrypt: true },
    '/amplify/nimbus/function/daily-api-url': { decrypt: false },
    '/amplify/nimbus/function/daily-domain-id': { decrypt: true }
  });
  return parametersPathToKey<DailyParameters>(result);
}

const dailyParameters = await getDailyParameters();

const apiKey = dailyParameters['daily-api-key'];
const apiUrl = dailyParameters['daily-api-url'];
const domainId = dailyParameters['daily-domain-id'];

export type CreateDailyRoomOptions = {
  slugId: string;
  startTimestamp: number;
  durationMs: number;
};

/**
 * Creates a new Daily.co room
 * @param options - Options for creating the room
 * @param logger - Logger instance for logging operations
 * @returns - The URL of the created room
 * @throws - If room creation fails
 */
export async function createDailyRoom(
  { slugId, durationMs }: CreateDailyRoomOptions,
  logger: Logger
) {
  logger.info(`Creating Daily room for slugId: ${slugId}`);

  // Calculate start and end times
  const startTime = dayjs();
  const endTime = startTime
    .add(durationMs, 'millisecond')
    .add(roomExpiryHours, 'hours');

  // Prepare room creation input
  const createRoomInput = {
    name: slugId,
    privacy: 'private',
    properties: {
      exp: endTime.unix(),
      eject_at_room_exp: true,
      enable_people_ui: true,
      enable_emoji_reactions: true,
      enable_pip_ui: false,
      enable_hand_raising: false,
      enable_live_captions_ui: true,
      enable_network_ui: false,
      enable_knocking: false,
      start_video_off: true,
      start_audio_off: true,
    }
  };

  logger.debug(`Options for room: ${JSON.stringify(createRoomInput)}`);

  // Send request to create room
  const roomResponse = await fetch(`${apiUrl}/rooms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(createRoomInput)
  });

  // Handle error response
  if (!roomResponse.ok) {
    logger.error(`Failed to create room: ${roomResponse.statusText}`);
    throw new Error(`Failed to create room: ${roomResponse.statusText}`);
  }

  // Parse and return room data
  const roomData = (await roomResponse.json()) as { url: string };
  const roomUrl = roomData.url;
  logger.info(`Daily room created successfully with URL: ${roomUrl}`);
  return { roomUrl };
}

export type createTokenOptions = {
  slugId: string;
  publicProfile: CurrentUserPublicProfileSelectedSet | null | undefined;
};

/**
 * Creates a host token for a Daily.co room
 * @param options - Options for creating the host token
 * @param logger - Logger instance for logging operations
 * @returns - The created host token
 * @throws - If token creation fails
 */
export async function createHostToken(
  { slugId, publicProfile }: createTokenOptions,
  logger: Logger
) {
  logger.info(`Creating host token for slugId: ${slugId}`);

  // Create a jwt token signed with the api key
  const createTokenInput = {
    r: slugId,
    d: domainId,
    o: true,
    ud: publicProfile?.publicProfileId,
    u: publicProfile?.displayName
  };

  const token = jwt.sign(createTokenInput, apiKey, {
    expiresIn: dayjs.duration({ minutes: tokenExpiryMinutes }).asSeconds()
  });

  logger.info(`Host token created successfully`);
  return { token };
}

/**
 * Creates a participant token for a Daily.co room
 * @param options - Options for creating the participant token
 * @param logger - Logger instance for logging operations
 * @returns - The created participant token
 * @throws - If token participant fails
 */
export async function createParticipantToken(
  { slugId, publicProfile }: createTokenOptions,
  logger: Logger
) {
  logger.info(`Creating participant token for slugId: ${slugId}`);

  // Create a jwt token signed with the api key
  const createTokenInput = {
    r: slugId,
    d: domainId,
    ud: publicProfile?.publicProfileId,
    u: publicProfile?.displayName
  };

  const token = jwt.sign(createTokenInput, apiKey, {
    expiresIn: dayjs.duration({ minutes: tokenExpiryMinutes }).asSeconds()
  });

  logger.info(`Participant token created successfully`);
  return { token };
}

/**
 * Deletes a Daily.co room
 * @param slugId - The ID of the room to delete
 * @param logger - Logger instance for logging operations
 * @throws - If room deletion fails
 */
export async function deleteDailyRoom(slugId: string, logger: Logger) {
  logger.info(`Deleting Daily room with slugId: ${slugId}`);

  const deleteResponse = await fetch(`${apiUrl}/rooms/${slugId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${apiKey}`
    }
  });

  if (!deleteResponse.ok) {
    logger.error(`Failed to delete room: ${deleteResponse.statusText}`);
    throw new Error(`Failed to delete room: ${deleteResponse.statusText}`);
  }

  logger.info(`Daily room ${slugId} deleted successfully`);
}
