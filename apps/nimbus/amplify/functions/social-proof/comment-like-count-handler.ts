import type { DynamoDBStreamHandler, DynamoDBRecord } from 'aws-lambda';
import { createStreamHandler, getFieldId } from './createStreamHandler';

export const commentLikeCountHandler = createStreamHandler(
  'likesCount',
  'comment-like-count-handler',
  (record: DynamoDBRecord) => getFieldId(record, 'commentId')
);

export const handler: DynamoDBStreamHandler = commentLikeCountHandler;
