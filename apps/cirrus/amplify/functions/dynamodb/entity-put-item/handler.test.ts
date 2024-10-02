import { handler } from './handler';
import 'aws-sdk-client-mock-jest';
import { mockClient } from 'aws-sdk-client-mock';
import type { Context, DynamoDBStreamEvent } from 'aws-lambda';
import {
  PersonalizeEventsClient,
  PutItemsCommand
} from '@aws-sdk/client-personalize-events';
import { faker } from '@faker-js/faker';
import { DynamoDBRecord } from 'aws-lambda/trigger/dynamodb-stream';

type DynamoEventName = 'INSERT' | 'MODIFY' | 'REMOVE';

const personalizeClientMock = mockClient(PersonalizeEventsClient);

describe('handler', () => {
  afterEach(() => {
    personalizeClientMock.resetHistory();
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

    const now = new Date();

    await handler(
      mockDynamoStreamEvent(
        eventName as DynamoEventName,
        entityType,
        recordsCount,
        now
      ),
      {} as Context,
      jest.fn()
    );

    expect(personalizeClientMock).toHaveReceivedCommandWith(PutItemsCommand, {
      datasetArn: '',
      items: new Array(recordsCount).fill({
        itemId: 'entity-slug',
        properties: JSON.stringify({
          genres: entityType,
          title: 'Entity Title',
          keywords: 'communication|confidence|emotion',
          published: eventName !== 'REMOVE' ? 'True' : 'False',
          creationTimestamp: now.getTime()
        })
      })
    });
  });

  it('handles only supported entity types', async () => {
    const now = new Date();

    const event: DynamoDBStreamEvent = {
      Records: [
        mockDynamoStreamRecord('INSERT', 'DAILY_FIRE', now),
        mockDynamoStreamRecord('INSERT', 'KEYNOTE', now),
        mockDynamoStreamRecord('MODIFY', 'REPLAY', now),
        mockDynamoStreamRecord('INSERT', 'UNKNOWN', now)
      ]
    };

    await handler(event, {} as Context, jest.fn());

    expect(personalizeClientMock).toHaveReceivedCommandWith(PutItemsCommand, {
      datasetArn: '',
      items: [
        {
          itemId: 'entity-slug',
          properties: JSON.stringify({
            genres: 'REPLAY',
            title: 'Entity Title',
            keywords: 'communication|confidence|emotion',
            published: 'True',
            creationTimestamp: now.getTime()
          })
        }
      ]
    });
  });

  it('handles entity without keywords', async () => {
    const now = new Date();

    const event: DynamoDBStreamEvent = {
      Records: [mockDynamoStreamRecord('INSERT', 'REPLAY', now, false)]
    };

    await handler(event, {} as Context, jest.fn());

    expect(personalizeClientMock).toHaveReceivedCommandWith(PutItemsCommand, {
      datasetArn: '',
      items: [
        {
          itemId: 'entity-slug',
          properties: JSON.stringify({
            genres: 'REPLAY',
            title: 'Entity Title',
            keywords: null,
            published: 'True',
            creationTimestamp: now.getTime()
          })
        }
      ]
    });
  });

  it('handles input records in batches', async () => {
    const now = new Date();
    const record = mockDynamoStreamRecord('INSERT', 'GROWTH_REC', now);

    const event: DynamoDBStreamEvent = {
      Records: new Array(23).fill(record)
    };

    await handler(event, {} as Context, jest.fn());

    expect(personalizeClientMock).toHaveReceivedCommandTimes(
      PutItemsCommand,
      3
    );
  });
});

function mockDynamoStreamEvent(
  eventName: DynamoEventName,
  entityType: string,
  count: number,
  now: Date
): DynamoDBStreamEvent {
  const record = mockDynamoStreamRecord(eventName, entityType, now);

  return {
    Records: new Array(count).fill(record)
  };
}

function mockDynamoStreamRecord(
  eventName: DynamoEventName,
  entityType: string,
  now: Date,
  includeKeywords: boolean = true
): DynamoDBRecord {
  const nowISO = now.toISOString();
  let record: any = {
    slugId: { S: 'entity-slug' },
    entityType: { S: entityType },
    title: { S: 'Entity Title' },
    createdAt: { S: nowISO },
    updatedAt: { S: nowISO },
    publishAt: { S: nowISO }
  };

  record = includeKeywords
    ? {
        ...record,
        keywords: {
          L: [
            {
              S: 'communication'
            },
            {
              S: 'confidence'
            },
            {
              S: 'emotion'
            },
            {
              S: undefined
            }
          ]
        }
      }
    : record;

  return {
    eventName,
    eventID: '1',
    dynamodb: {
      NewImage: ['INSERT', 'MODIFY'].includes(eventName) ? record : {},
      OldImage: ['REMOVE'].includes(eventName) ? record : {}
    }
  };
}
