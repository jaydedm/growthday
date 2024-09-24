import { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../data/resource';
import { createMeetup, CreateMeetupInput } from './graphql/graphql-mutations';
import { assertAuthValidation } from '../../utils/validations';
import { env } from '$amplify/env/create-meetup';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Slugify } from '../../../utils/slugify';
import { getMeetup } from './graphql/graphql-queries';
import dayjs from 'dayjs';

const logger = new Logger({
  serviceName: 'CreateMeetupHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

/**
 * Handler to create a meetup. Meetup is an entity, therefore we don't allow users to directly create them
 * Instead the task is delegated to a priviledged lambda, which specifically focuses on creating meetups
 *
 * @async
 * @function
 * @param event - The event object containing meetup details.
 * @param event.arguments.slugId - The unique identifier for the meetup.
 * @param event.identity - The identity object containing user information.
 * @param event.identity.sub - The user's unique identifier.
 * @param event.arguments - Pyaload for creating meetup entity
 * @returns - A promise that resolves with slugId of created meetup
 */
export const handler: Schema['createMeetup']['functionHandler'] = async (
  event
) => {
  try {
    logger.debug(`Creating meetup for event: ${JSON.stringify(event)}`);
    assertAuthValidation(event);

    // Create a unique slug
    // Start by slugifying the title and increment the counter till no collision found
    let hasSlugConlict = false;
    let slugId = Slugify.toSlug(event.arguments.title);

    do {
      logger.debug(`Checking for collisions on the slug: ${slugId}`);
      const exisitngMeetup = await getMeetup(slugId);
      if (Boolean(exisitngMeetup)) {
        logger.debug(`Collision found, incrementing counter`);
        hasSlugConlict = true;
        slugId = Slugify.incrementCollisionSuffix(slugId);
      } else {
        hasSlugConlict = false;
      }
    } while (hasSlugConlict);

    logger.debug(`Unique slug for the meetup: ${slugId}`);

    const {
      title,
      description,
      startTime,
      duration,
      authorPublicProfileId,
      visibility,
      thumbnailUrl,
      thumbnailHeight,
      thumbnailWidth
    } = event.arguments;

    const images: CreateMeetupInput['input']['images'] = [];

    if (thumbnailUrl) {
      images.push({
        url: thumbnailUrl,
        height: thumbnailHeight ?? 0,
        width: thumbnailWidth ?? 0,
        imageType: 'THUMBNAIL'
      });
    }

    const response = await createMeetup({
      title,
      description,
      startTime,
      duration,
      authorPublicProfileId,
      slugId,
      visibility: visibility as Schema['EntityVisibility']['type'],
      entityType: 'MEETUP',
      liveState: 'UPCOMING',
      publishAt: dayjs().format('YYYY-MM-DD'),
      images
    });

    const createdSlugId = response.slugId ?? '';

    logger.info(`Created meetup for slugId ${createdSlugId}`);
    return { slugId: createdSlugId };
  } catch (error) {
    logger.error(
      `Error while creating meetup: ${typeof error === 'object' ? JSON.stringify(error) : error}`
    );
    throw error;
  }
};
