import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import {
  processSocialProofRecord,
  getDynamoDBEntry,
  getFieldId
} from './createStreamHandler';
import { Logger } from '@aws-lambda-powertools/logger';
import { processMeetupRsvpCount } from '../mutations/meetups/streaming/process-meetup-rsvp-count';

const logger = new Logger({
  logLevel: 'INFO',
  serviceName: 'rsvp-stream-count-handler'
});

const isMeetup = (record: DynamoDBRecord): boolean => {
  const entry = getDynamoDBEntry(record);
  return entry?.parentType?.S === 'MEETUP';
};

export const handler: DynamoDBStreamHandler = async (event) => {
  logger.debug(`Processing event: ${JSON.stringify(event)}`);
  const errors: { batchItemFailures: { itemIdentifier: string }[] } = {
    batchItemFailures: []
  };

  for (const record of event.Records) {
    try {
      if (isMeetup(record)) {
        logger.info('Incrementing meetup proof RSVP count');
        await processMeetupRsvpCount(record, logger);
      } else {
        logger.info('Incrementing social proof RSVP count');
        await processSocialProofRecord(
          record,
          'rsvpCount',
          () => getFieldId(record, 'parentId'),
          logger
        );
      }
    } catch (e) {
      logger.error(
        `Could not process record ${JSON.stringify(record)} due to error: ${e}`
      );
      errors.batchItemFailures.push({
        itemIdentifier: record.dynamodb?.SequenceNumber ?? ''
      });
    }
  }

  logger.info(`Processed ${event.Records.length} records.`);
  return errors;
};
