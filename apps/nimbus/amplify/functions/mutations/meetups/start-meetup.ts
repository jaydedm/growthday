import { env } from '$amplify/env/start-meetup';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import type { AppSyncIdentityCognito } from 'aws-lambda';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import utc from 'dayjs/plugin/utc';
import type { Schema } from '../../../data/resource';
import { assertAuthValidation } from '../../utils/validations';
import { createChatRoom, updateMeetup } from './graphql/graphql-mutations';
import { getMeetup, getUserProfile } from './graphql/graphql-queries';
import { createDailyRoom, createHostToken } from './utils/daily';

dayjs.extend(duration);
dayjs.extend(utc);

const logger = new Logger({
  serviceName: 'StartMeetupHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handles the start of a meetup. Currently can only be called by host
 * Validates the current user as host by checking ownership of the meetup
 * Then creates a Daily.co room and creates a corresponding asset
 * Finally updates the meetup state to LIVE
 *
 * @async
 * @function
 * @param event - The event object containing meetup details.
 * @param event.arguments.slugId - The unique identifier for the meetup.
 * @param event.identity - The identity object containing user information.
 * @param event.identity.sub - The user's unique identifier.
 * @returns - A promise that resolves to an object containing the host token.
 */
export const handler: Schema['startMeetup']['functionHandler'] = async (
  event
) => {
  try {
    logger.debug(
      `Starting meetup handler with event: ${JSON.stringify(event)}`
    );
    assertAuthValidation(event);

    const slugId = event.arguments.slugId;
    const user = (event.identity as AppSyncIdentityCognito).sub;

    if (!slugId) {
      throw new Error('No slug id found');
    }

    logger.debug(`Fetching meetup with slugId: ${slugId}`);
    const [meetup, userProfile] = await Promise.all([
      getMeetup(slugId),
      getUserProfile(user)
    ]);

    if (!meetup) {
      throw new Error(`No meetup found with slugId: ${slugId}`);
    }

    if (meetup.owner !== user) {
      throw new Error(`Current user is not the owner of meetup`);
    }

    logger.debug(`Creating Daily room for meetup`);
    const room = await createDailyRoom(
      {
        slugId,
        startTimestamp: dayjs.utc(meetup.startTime).valueOf(),
        durationMs: dayjs
          .duration({ minutes: meetup.duration || 0 })
          .asMilliseconds()
      },
      logger
    );

    const roomUrl = room.roomUrl;

    logger.debug(`Creating host token for meetup`);
    const hostTokenData = await createHostToken(
      { slugId, publicProfile: userProfile },
      logger
    );

    let chatRoomId;
    // Create a chatroom for the meetup
    try {
      logger.debug('Creating chatRoom from meetup');
      const chatRoom = await createChatRoom({ entityId: slugId });

      chatRoomId = chatRoom.id;
      logger.info('ChatRoom successfully created', { chatRoom });
    } catch (error) {
      // The chatroom failed to create.  We will continue with meetup creation.
      logger.error('Error creating chatroom', { error });
    }

    logger.debug(`Setting liveState of meetup to LIVE along with the room URL`);
    await updateMeetup({
      slugId,
      liveState: 'LIVE',
      roomUrl,
      chatRoomId
    });

    logger.info(`Meetup started successfully`);
    return { token: hostTokenData.token, url: roomUrl, chatRoomId };
  } catch (error) {
    logger.error(
      `Error starting meetup: ${typeof error === 'object' ? JSON.stringify(error) : error}`
    );
    throw error;
  }
};
