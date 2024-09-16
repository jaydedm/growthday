import { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../data/resource';
import { getMeetup, getUserProfile } from './graphql/graphql-queries';
import type { AppSyncIdentityCognito } from 'aws-lambda';
import { updateMeetup } from './graphql/graphql-mutations';
import { assertAuthValidation } from '../../utils/validations';
import { env } from '$amplify/env/end-meetup';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

const logger = new Logger({
  serviceName: 'EndMeetupHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handles ending a meetup. 
 * Validates that the current user is host by checking their public profile Id against meetup author
 * And then updates the meetup liveState to ENDED
 *
 * @async
 * @function
 * @param event - The event object containing meetup details.
 * @param event.arguments.slugId - The unique identifier for the meetup.
 * @param event.identity - The identity object containing user information.
 * @param event.identity.sub - The user's unique identifier.
 * @returns - A promise that resolves to an object containing the host token.
 */
export const handler: Schema['endMeetup']['functionHandler'] = async (
  event
) => {
  try {
    logger.debug(`Ending meetup handler with event: ${JSON.stringify(event)}`);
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

    logger.debug(`Setting meetup state as ENDED`);
    const liveState: Schema['EntityLiveState']['type'] = 'ENDED';
    await updateMeetup({ slugId, liveState });

    logger.info(`Meetup ended successfully`);
    return { liveState };
  } catch (error) {
    logger.error(
      `Error ending meetup: ${typeof error === 'object' ? JSON.stringify(error) : error}`
    );
    throw error;
  }
};
