import { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../data/resource';
import type { AppSyncIdentityCognito } from 'aws-lambda';
import { createDailyRoom, createHostToken } from './utils/daily';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import utc from 'dayjs/plugin/utc';
import { createAsset, updateMeetup } from './graphql/graphql-mutations';
import { assertAuthValidation } from '../../utils/validations';
import { getMeetup, getUserProfile } from './graphql/graphql-queries';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { env } from '$amplify/env/start-meetup';

dayjs.extend(duration);
dayjs.extend(utc);

const logger = new Logger({
  serviceName: 'StartMeetupHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handles the start of a meetup. Currently can only be called by host
 * Validates the current user as host by checking their public profile ID against the entity author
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

    if (meetup.authorPublicProfileId !== userProfile.publicProfileId) {
      throw new Error(`Current user is not the owner of meetup`);
    }

    const existingRoom = meetup.assets.items.find(
      (asset) => asset.assetType === 'LIVE_ROOM_URL'
    );

    // Handle existing room - if start was called before but failed after creating Daily room
    let roomUrl = '';
    if (!!existingRoom) {
      logger.debug(`Found an existing Daily room for the meetup`);

      roomUrl = existingRoom.locator;
    } else {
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

      roomUrl = room.roomUrl;
    }

    logger.debug(`Creating host token for meetup`);
    const hostTokenData = await createHostToken(
      { slugId, publicProfile: userProfile },
      logger
    );

    logger.debug(`Creating asset with live room URL`);
    await createAsset({
      entityId: slugId,
      assetType: 'LIVE_ROOM_URL',
      locator: roomUrl
    });

    logger.debug(`Setting liveState of meetup to LIVE`);
    await updateMeetup({
      slugId,
      liveState: 'LIVE'
    });

    logger.info(`Meetup started successfully`);
    return { token: hostTokenData.token, url: roomUrl };
  } catch (error) {
    logger.error(
      `Error starting meetup: ${typeof error === 'object' ? JSON.stringify(error) : error}`
    );
    throw error;
  }
};
