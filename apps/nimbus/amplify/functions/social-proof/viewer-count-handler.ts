import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';

const viewerCountHandler = createStreamHandler(
  'viewerCount',
  'viewer-count-stream-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'entityId')
);

export const handler: DynamoDBStreamHandler = viewerCountHandler;
