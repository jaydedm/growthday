import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';

export const entityLikeCountHandler = createStreamHandler(
  'likesCount',
  'entity-likes-count-stream-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'entityId')
);

export const handler: DynamoDBStreamHandler = entityLikeCountHandler;
