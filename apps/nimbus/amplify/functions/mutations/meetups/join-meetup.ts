import { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../data/resource';
import { getMeetup, getUserProfile } from './graphql/graphql-queries';
import type { AppSyncIdentityCognito } from 'aws-lambda';
import { createHostToken, createParticipantToken } from './utils/daily';
import { assertAuthValidation } from '../../utils/validations';
import { env } from '$amplify/env/join-meetup';
import { LogLevel } from '@aws-lambda-powertools/logger/types';

const logger = new Logger({
  serviceName: 'JoinMeetupHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handles joining a meetup.
 * Creates an owner token for the host. Does not create any token for attendees
 * Waiting room flow to be used there
 *
 * @async
 * @function
 * @param event - The event object containing meetup details.
 * @param event.arguments.slugId - The unique identifier for the meetup.
 * @param event.identity - The identity object containing user information.
 * @param event.identity.sub - The user's unique identifier.
 * @returns - A promise that resolves to an object containing the host token.
 */
export const handler: Schema['joinMeetup']['functionHandler'] = async (
  event
) => {
  try {
    logger.debug(`Join meetup handler with event: ${JSON.stringify(event)}`);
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
      logger.info(`Generating participant token`);
      return {
        token: (
          await createParticipantToken(
            { slugId, publicProfile: userProfile },
            logger
          )
        ).token
      };
    }

    logger.debug(`Current user is the owner of meetup`);
    logger.debug(`Creating host token for meetup`);
    const hostTokenData = await createHostToken(
      { slugId, publicProfile: userProfile },
      logger
    );

    logger.info(`Host token created`);
    return { token: hostTokenData.token };
  } catch (error) {
    logger.error(
      `Error creating token: ${typeof error === 'object' ? JSON.stringify(error) : error}`
    );
    throw error;
  }
};
