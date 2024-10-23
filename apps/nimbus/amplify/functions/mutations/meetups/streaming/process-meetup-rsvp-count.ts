import type { Logger } from '@aws-lambda-powertools/logger';
import { DynamoDBRecord } from 'aws-lambda';
import {
  getFieldId,
  getIncrement
} from '../../../social-proof/createStreamHandler';
import { getMeetup } from '../graphql/graphql-queries';
import { updateMeetup } from '../graphql/graphql-mutations';

export async function processMeetupRsvpCount(
  record: DynamoDBRecord,
  logger: Logger
) {
  const parentId = getFieldId(record, 'parentId');
  logger.debug(`Parent Id: ${parentId}`);
  if (!parentId) {
    throw new Error('Parent Id is missing in the record');
  }

  const meetup = await getMeetup(parentId);
  if (!meetup) {
    throw new Error('Meetup not found');
  }
  logger.debug(
    `Existing Meetup RSVP Count = ${meetup.rsvpCount}, version = ${meetup.version}`
  );

  const newVersion = (meetup.version ?? 0) + 1;
  const newRsvpCount = (meetup.rsvpCount ?? 0) + getIncrement(record);
  logger.debug(
    `Updating with new RSVP count = ${newRsvpCount}, new version = ${newVersion}`
  );

  await updateMeetup(
    {
      version: newVersion,
      slugId: parentId,
      rsvpCount: newRsvpCount
    },
    { version: { eq: meetup.version } }
  );
}
