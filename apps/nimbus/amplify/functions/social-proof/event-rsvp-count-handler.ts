import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';

export const eventRSVPHandler = createStreamHandler(
  'rsvpCount',
  'event-rsvp-count-stream-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'parentId')
);

export const handler: DynamoDBStreamHandler = eventRSVPHandler;
