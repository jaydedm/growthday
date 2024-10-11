import type { SQSEvent } from 'aws-lambda';
import { Logger } from '@aws-lambda-powertools/logger';
import { env } from '$amplify/env/start-meetup';
import type { LogLevel } from '@aws-lambda-powertools/logger/types';
import { updateMeetup } from '../graphql/graphql-mutations';
import { DailyRudderStackMeetingEndedEvent } from './types';

const logger = new Logger({
  serviceName: 'OnMeetupEndHandler',
  logLevel: env.LOG_LEVEL as LogLevel
});

export const handler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    logger.debug(`Processing record: ${JSON.stringify(record)}`);
    const body = JSON.parse(record.body) as DailyRudderStackMeetingEndedEvent;
    const slugId = body.detail.properties.payload.room;

    if (!slugId) {
      throw new Error('Room ID not found in the event');
    }

    logger.info(`Marking meetup with slugId: ${slugId} ended}`);
    await updateMeetup({
      slugId,
      liveState: 'ENDED'
    });
    logger.debug(`Marked meetup ended`);
  }
};
