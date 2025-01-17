import { Logger } from '@aws-lambda-powertools/logger';
import { Handler } from 'aws-lambda';
import { MeetupNotificationEvent, UserWithIds } from './types';
import { getMeetup } from '../../common/queries/get-meetup-with-rsvp';
import { chunks } from '../../../utils/list-utils';
import { getUserUuidByUserId } from '../../common/queries/get-user-uuid';

export const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'MeetupNotificationHandler'
});

const CHUNK_SIZE = 20;

/**
 * This is a temporary lambda that returns all user UUIDs (`external_id`s for Braze)
 * of users who RSVPed to a provided meetup.
 *
 * @param event with Meetup slug ID
 */
export const handler: Handler = async (
  event: MeetupNotificationEvent
): Promise<string> => {
  logger.info('Received Meetup notification event', {
    event: JSON.stringify(event, null, 2)
  });

  try {
    const meetup = await getMeetup(event.slugId);
    const rsvpUsers = meetup?.rsvps?.items.map((it) => it.owner) ?? [];
    const rsvpChunks = [...chunks(rsvpUsers ?? [], CHUNK_SIZE)];

    const usersWithIds: UserWithIds[][] = [];

    for (let i = 0; i < rsvpChunks.length; i++) {
      logger.info(`Processing chunk ${i + 1} of ${rsvpChunks.length}`);

      usersWithIds.push(await mapToUserUuids(rsvpChunks[i]));

      logger.info(`Processed chunk ${i + 1} of ${rsvpChunks.length}`);
    }

    return usersWithIds
      .flat()
      .map((it) => `${it.userId},${it.userUuid}`)
      .join('\n');
  } catch (error: any) {
    logger.error(`Error: ${error.message}`, { error });
    throw error;
  }
};

async function mapToUserUuids(users: string[]): Promise<UserWithIds[]> {
  return await Promise.all(
    users.map(async (it) => {
      const userUuid = await getUserUuidByUserId(it);
      if (!userUuid) {
        logger.info(`A new user ${it}, UUID is the same`);
      }
      return {
        userId: it,
        userUuid: userUuid ?? it
      };
    })
  );
}
