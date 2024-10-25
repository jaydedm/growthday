import { SQSEvent } from 'aws-lambda';
import 'aws-sdk-client-mock-jest';
import {
  PersonalizeEventsClient,
  PutEventsCommandInput
} from '@aws-sdk/client-personalize-events';
import { mockClient } from 'aws-sdk-client-mock';
import * as lambda from './handler';
import { faker } from '@faker-js/faker';
import { RudderStackEvent, RudderStackEventProps } from '../types';
import { Context } from 'aws-lambda';

const EVENT_CLICK = 'click';
const USER_ID = 'user-id';

const personalizeMock = mockClient(PersonalizeEventsClient);

type EventProps = {
  channel: string | undefined;
  entityType: string | undefined;
};

describe('handle()', () => {
  const mockContext: Context = {} as Context;
  const callback = () => {};

  beforeEach(() => {
    jest.clearAllMocks();
    personalizeMock.resetHistory();
    personalizeMock.resolves({});
  });

  test.each([
    {
      channel: 'web',
      props: {
        path: '/learn/courses/course-id/lesson-id'
      },
      type: 'page',
      expectedEntityType: 'COURSE_LESSON',
      expectedEventType: 'click',
      expectedItemId: 'lesson-id'
    },
    {
      channel: 'web',
      props: {
        path: '/learn/courses/course-id'
      },
      type: 'page',
      expectedEntityType: 'COURSE',
      expectedEventType: 'click',
      expectedItemId: 'course-id'
    },
    {
      channel: 'web',
      props: {
        path: '/learn/replays/replay-id'
      },
      type: 'page',
      expectedEntityType: 'REPLAY',
      expectedEventType: 'click',
      expectedItemId: 'replay-id'
    },
    {
      channel: 'mobile',
      props: {
        element_id: 'course-id',
        entity_type: 'course',
        parent_id: 'search-results'
      },
      type: 'track',
      expectedEntityType: 'COURSE',
      expectedEventType: 'watch',
      expectedItemId: 'course-id'
    },
    {
      channel: 'mobile',
      props: {
        element_id: 'lesson-id',
        entity_type: 'course_lesson',
        parent_id: 'search-results'
      },
      type: 'track',
      expectedEntityType: 'COURSE_LESSON',
      expectedEventType: 'watch',
      expectedItemId: 'lesson-id'
    }
  ])(
    'should call PutEventsCommand for $channel $expectedEntityType $expectedItemId',
    async ({
      channel,
      props,
      type,
      expectedEntityType,
      expectedEventType,
      expectedItemId
    }) => {
      const event = createRudderStackEvent(channel, props, type);

      // Call lambda
      await lambda.handler(createSQSEvent(event), mockContext, callback);

      const params = personalizeMock.call(0).firstArg
        .input as PutEventsCommandInput;
      const paramsEvent = params.eventList?.length
        ? params.eventList[0]
        : undefined;
      const paramsEventProps: EventProps | undefined = paramsEvent?.properties
        ? JSON.parse(paramsEvent.properties.toString())
        : undefined;

      // Verify
      expect(params.userId).toBe(USER_ID);
      expect(params.sessionId).toBe(event.detail.context.sessionId);
      expect(paramsEvent?.eventType).toBe(expectedEventType);
      expect(paramsEvent?.itemId).toBe(expectedItemId);
      expect(paramsEventProps?.channel).toBe(channel);
      expect(paramsEventProps?.entityType).toBe(expectedEntityType);
    }
  );

  test.each([
    {
      channel: 'web',
      props: {
        path: '/dashboard'
      },
      type: 'page'
    },
    {
      channel: 'web',
      props: {
        path: '/learn/course/'
      },
      type: 'page'
    },
    {
      channel: 'web',
      props: {
        path: '/learn/unknown-entity/entity-id'
      },
      type: 'page'
    },
    {
      channel: 'mobile',
      props: {},
      type: 'page'
    },
    {
      channel: 'mobile',
      props: {
        element_id: undefined,
        parent_id: 'search-results'
      },
      type: 'track'
    },
    {
      channel: 'mobile',
      props: {
        element_id: 'course-id',
        parent_id: 'untracked-component'
      },
      type: 'track'
    }
  ])(
    'should skip event for $channel $type $props',
    async ({ channel, props, type }) => {
      const event = createRudderStackEvent(channel, props, type);

      // Call lambda
      await lambda.handler(createSQSEvent(event), mockContext, callback);

      // Verify
      expect(personalizeMock.calls()).toHaveLength(0);
    }
  );
});

function createRudderStackEvent(
  channel: string,
  properties: RudderStackEventProps,
  type: string
): RudderStackEvent {
  const rudderId = faker.string.uuid();
  const timestampISO = new Date().toISOString();

  return {
    id: rudderId,
    source: 'rudderstack',
    time: '2024-09-03T13:56:11Z',
    detail: {
      channel,
      context: {
        app: {
          build: '5',
          name: 'GrowthDay',
          namespace: 'com.growthday',
          version: '3.0.0'
        },
        library: {
          name: 'com.rudderstack.android.sdk.core',
          version: '1.24.0'
        },
        locale: 'en-US',
        sessionId: '1725371706'
      },
      event: EVENT_CLICK,
      messageId: faker.string.uuid(),
      properties,
      timestamp: timestampISO,
      type,
      userId: USER_ID
    }
  };
}

function createSQSEvent(event: RudderStackEvent) {
  const sqsEvent: SQSEvent = {
    Records: [
      {
        attributes: {
          ApproximateFirstReceiveTimestamp: '',
          ApproximateReceiveCount: '',
          SenderId: '',
          SentTimestamp: ''
        },
        awsRegion: 'us-east-1',
        messageId: faker.string.uuid(),
        body: JSON.stringify(event),
        eventSource: 'aws:sqs',
        eventSourceARN: 'arn:aws:sqs:us-east-1:12345:queueName',
        md5OfBody: '',
        messageAttributes: {},
        receiptHandle: ''
      }
    ]
  };

  return sqsEvent;
}
