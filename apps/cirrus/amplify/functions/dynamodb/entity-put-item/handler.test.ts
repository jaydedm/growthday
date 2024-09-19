import { handler } from './handler';
import 'aws-sdk-client-mock-jest';
import { mockClient } from 'aws-sdk-client-mock';
import type { Context, DynamoDBStreamEvent } from 'aws-lambda';
import {
  PersonalizeEventsClient,
  PutItemsCommand
} from '@aws-sdk/client-personalize-events';
import { faker } from '@faker-js/faker';

type DynamoEventName = 'INSERT' | 'MODIFY' | 'REMOVE';

// Mock the PersonalizeEventsClient
const personalizeClientMock = mockClient(PersonalizeEventsClient);

describe('handler', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('handles event with empty records', async () => {
    const event: DynamoDBStreamEvent = { Records: [] };

    await handler(event, {} as Context, jest.fn());

    expect(personalizeClientMock).not.toHaveReceivedCommand(PutItemsCommand);
  });

  it.each<{ eventName: DynamoEventName; entityType: string }>([
    { eventName: 'INSERT', entityType: 'COURSE' },
    { eventName: 'MODIFY', entityType: 'COURSE' },
    { eventName: 'REMOVE', entityType: 'COURSE' },

    { eventName: 'INSERT', entityType: 'COURSE_LESSON' },
    { eventName: 'MODIFY', entityType: 'COURSE_LESSON' },
    { eventName: 'REMOVE', entityType: 'COURSE_LESSON' },

    { eventName: 'INSERT', entityType: 'GROWTH_REC' },
    { eventName: 'MODIFY', entityType: 'GROWTH_REC' },
    { eventName: 'REMOVE', entityType: 'GROWTH_REC' },

    { eventName: 'INSERT', entityType: 'GROWTH_REC' },
    { eventName: 'MODIFY', entityType: 'GROWTH_REC' },
    { eventName: 'REMOVE', entityType: 'GROWTH_REC' },

    { eventName: 'INSERT', entityType: 'REPLAY' },
    { eventName: 'MODIFY', entityType: 'REPLAY' },
    { eventName: 'REMOVE', entityType: 'REPLAY' }
  ])('handles $eventName $entityType', async ({ eventName, entityType }) => {
    const recordsCount = faker.number.int({ min: 1, max: 3 });

    personalizeClientMock.resetHistory();

    await handler(
      mockSqsEvent(eventName as DynamoEventName, entityType, recordsCount),
      {} as Context,
      jest.fn()
    );

    expect(personalizeClientMock).toHaveReceivedCommandTimes(
      PutItemsCommand,
      recordsCount
    );
  });
});

function mockSqsEvent(
  eventName: DynamoEventName,
  entityType: string,
  count: number
): DynamoDBStreamEvent {
  const now = new Date().toISOString();
  const record = {
    slugId: { S: 'entity-slug' },
    entityType: { S: entityType },
    title: { S: 'Entity Title' },
    createdAt: { S: now },
    updatedAt: { S: now },
    publishAt: { S: now }
  };

  return {
    Records: new Array(count).fill({
      eventName,
      eventID: '1',
      dynamodb: {
        NewImage: ['INSERT', 'MODIFY'].includes(eventName) ? record : {},
        OldImage: ['REMOVE'].includes(eventName) ? record : {}
      }
    })
  };
}
