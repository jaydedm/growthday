import { Logger } from '@aws-lambda-powertools/logger';
import type { Schema } from '../../../data/resource';
import { createMeetup } from './graphql/graphql-mutations';
import { assertAuthValidation } from '../../utils/validations';
import { env } from '$amplify/env/create-meetup';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Slugify } from '../../../utils/slugify';
import {kebabCase} from 'lodash'

const logger = new Logger({
  serviceName: 'CreateMeetupHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

// Todo: Replace with Slugify after adjust for non english characters and collisons

// Random slug suffix
const generateRandomSuffix = (length: number) => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10); // Generates a random digit (0-9)
  }
  return result;
};

// Utility to generate slug from meetup title
export function createSlug(
  str: string | null | undefined,
  randomSuffix?: boolean
) {
  if (!str) {
    return '';
  }
  // First, apply kebabCase
  let slug = kebabCase(str);

  // Replace any non-alphanumeric characters
  slug = slug.replace(/[^\p{L}\p{N}-]+/gu, '');

  return slug + (randomSuffix ? `-${generateRandomSuffix(4)}` : '');
}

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

    const slugId = createSlug(event.arguments.title, true);

    const response = await createMeetup({
      ...event.arguments,
      slugId,
      visibility: event.arguments
        .visibility as Schema['EntityVisibility']['type'],
      entityType: 'MEETUP',
      liveState: 'UPCOMING'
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
