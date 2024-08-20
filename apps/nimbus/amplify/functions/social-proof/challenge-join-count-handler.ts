import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';

const joinCountHandler = createStreamHandler(
  'joinCount',
  'join-count-stream-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'entityId')
);

export const handler: DynamoDBStreamHandler = joinCountHandler;
