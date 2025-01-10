import { SQSEvent } from 'aws-lambda';
import { RudderAwsEventBridgeEvent, RudderEventType } from '../functions/types';

export const SQS_EVENT: SQSEvent = {
  Records: [
    {
      messageId: '12345',
      body: '{{rudderStackEvent}}',
      attributes: {
        ApproximateReceiveCount: '1',
        SentTimestamp: '1733011200000',
        SenderId: '12345',
        ApproximateFirstReceiveTimestamp: '1733011200000'
      },
      messageAttributes: {},
      eventSource: 'aws:sqs',
      eventSourceARN: 'arn:aws:sqs:us-east-1:12345:sqs-name',
      awsRegion: 'us-east-1',
      receiptHandle: '',
      md5OfBody: ''
    }
  ]
};

export const RUDDER_STACK_EVENT: RudderAwsEventBridgeEvent<any> = {
  'detail-type': 'front-end-event',
  detail: {
    channel: 'channel-name',
    context: {},
    event: '',
    messageId: '',
    originalTimestamp: '',
    properties: undefined,
    receivedAt: '',
    sentAt: '',
    timestamp: '',
    type: RudderEventType.TRACK,
    userId: ''
  },
  source: 'rudderstack',
  time: '2024-12-01T00:00:00.000Z'
};
