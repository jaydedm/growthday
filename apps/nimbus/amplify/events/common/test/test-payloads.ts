import { SQSEvent } from 'aws-lambda';
import { RudderAwsEventBridgeEvent, RudderEvent } from '../types/types-rudder';

/** SQS event payload */
export const SQS_EVENT: SQSEvent = {
  Records: [
    {
      messageId: '12345',
      body: '',
      attributes: {
        ApproximateReceiveCount: '',
        SentTimestamp: '',
        SenderId: '',
        ApproximateFirstReceiveTimestamp: ''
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

/** Simple RudderStack event */
export const RUDDER_SIMPLE_EVENT: RudderEvent<any, any, any> = {
  context: {},
  event: '',
  messageId: '9f93a3e3-97e3-4530-8895-4ce9e9f9fb38',
  originalTimestamp: '2025-01-10T01:00:00.000Z',
  properties: {},
  receivedAt: '2025-01-10T01:00:00.000Z',
  sentAt: '2025-01-10T01:00:00.000Z',
  timestamp: '2025-01-10T01:00:00.000Z',
  userId: '',
  type: 'track'
};

/** AWS Event Bridge envelope */
export const AWS_EVENT_BRIDGE_EVENT: RudderAwsEventBridgeEvent<any, any, any> =
  {
    'detail-type': 'front-end-event',
    detail: RUDDER_SIMPLE_EVENT,
    eventBusName: 'event-bus-name',
    source: 'rudderstack',
    time: '2025-01-10T00:00:00.000Z'
  };
