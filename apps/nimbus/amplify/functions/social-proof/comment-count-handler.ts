import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';

export const commentsCountHandler = createStreamHandler(
  'commentsCount',
  'comments-count-stream-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'parentId')
);

export const handler: DynamoDBStreamHandler = commentsCountHandler;
