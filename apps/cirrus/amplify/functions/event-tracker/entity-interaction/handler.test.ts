import { Context, SQSEvent } from 'aws-lambda';
import 'aws-sdk-client-mock-jest';
import {
  PersonalizeEventsClient,
  PutEventsCommandInput
} from '@aws-sdk/client-personalize-events';
import { mockClient } from 'aws-sdk-client-mock';
import * as lambda from './handler';
import { faker } from '@faker-js/faker';
import {
  RudderAwsEventBridgeEvent,
  RudderEventName,
  RudderEventType
} from '../../types';
import { createRudderStackEvent } from '../../../tests/fixtures/rudderstack-fixture';
import { FrontEndEvent } from '../types';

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
    // MOBILE 'Video Playback Started' event
    {
      channel: 'mobile',
      eventName: 'Video Playback Started',
      props: {
        element_id: 'lesson-id',
        entity_type: 'course_lesson'
      },
      type: 'track',
      expectedEntityType: 'COURSE_LESSON',
      expectedEventType: 'watch',
      expectedItemId: 'lesson-id'
    },
    // WEB CLICK event for lesson
    {
      channel: 'web',
      eventName: 'click',
      props: {
        path: '/learn/courses/course-id/lesson-id'
      },
      type: 'page',
      expectedEntityType: 'COURSE_LESSON',
      expectedEventType: 'click',
      expectedItemId: 'lesson-id'
    },
    // WEB CLICK event for course
    {
      channel: 'web',
      eventName: 'click',
      props: {
        path: '/learn/courses/course-id'
      },
      type: 'page',
      expectedEntityType: 'COURSE',
      expectedEventType: 'click',
      expectedItemId: 'course-id'
    },
    // WEB CLICK event for course
    {
      channel: 'web',
      eventName: 'click',
      props: {
        path: '/learn/replays/replay-id'
      },
      type: 'page',
      expectedEntityType: 'REPLAY',
      expectedEventType: 'click',
      expectedItemId: 'replay-id'
    },
    // MOBILE CLICK event, component type 'CARD' and `parent_id`
    {
      channel: 'mobile',
      eventName: 'click',
      props: {
        element_id: 'course-id',
        entity_type: 'course',
        name: 'Course name',
        parent_id: 'search-results',
        type: 'CARD'
      },
      type: 'track',
      expectedEntityType: 'COURSE',
      expectedEventType: 'watch',
      expectedItemId: 'course-id'
    },
    // MOBILE CLICK event, component type 'CARD' and `parent_id`
    {
      channel: 'mobile',
      eventName: 'click',
      props: {
        element_id: 'lesson-id',
        entity_type: 'course_lesson',
        name: 'Lesson name',
        parent_id: 'search-results',
        type: 'CARD'
      },
      type: 'track',
      expectedEntityType: 'COURSE_LESSON',
      expectedEventType: 'watch',
      expectedItemId: 'lesson-id'
    },
    // MOBILE CLICK event, component type 'CARD' no `parent_id`
    {
      channel: 'mobile',
      eventName: 'click',
      props: {
        element_id: 'lesson-id',
        entity_type: 'course_lesson',
        name: 'Lesson name',
        type: 'CARD'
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
      eventName,
      type,
      expectedEntityType,
      expectedEventType,
      expectedItemId
    }) => {
      const event = createRudderStackEvent(
        channel,
        props,
        eventName as RudderEventName,
        type as RudderEventType
      );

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
    },
    {
      channel: 'mobile',
      props: {
        element_id: 'course-id',
        parent_id: 'untracked-component'
      },
      type: 'track'
    },
    {
      channel: 'mobile',
      props: {
        element_id: 'featured-video-card',
        name: 'Featured Video Name',
        type: 'CARD'
      },
      type: 'track'
    }
  ])(
    'should skip event for $channel $type $props',
    async ({ channel, props, type }) => {
      const event = createRudderStackEvent(
        channel,
        props,
        RudderEventName.CLICK,
        type as RudderEventType
      );

      // Call lambda
      await lambda.handler(createSQSEvent(event), mockContext, callback);

      // Verify
      expect(personalizeMock.calls()).toHaveLength(0);
    }
  );
});

function createSQSEvent(event: RudderAwsEventBridgeEvent<FrontEndEvent>) {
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
