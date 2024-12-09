import { handler } from './handler';
import 'aws-sdk-client-mock-jest';
import { mockClient } from 'aws-sdk-client-mock';
import type { Context, DynamoDBStreamEvent } from 'aws-lambda';
import {
  PersonalizeEventsClient,
  PutUsersCommand
} from '@aws-sdk/client-personalize-events';
import { faker } from '@faker-js/faker';
import { DynamoDBRecord } from 'aws-lambda/trigger/dynamodb-stream';

type DynamoEventName = 'INSERT' | 'MODIFY' | 'REMOVE';

const USER_ID = 'a4a85458-1071-70cc-3973-9ec837a7f4ac';

const personalizeClientMock = mockClient(PersonalizeEventsClient);

describe('handler', () => {
  afterEach(() => {
    personalizeClientMock.resetHistory();
  });

  it('handles event with empty records', async () => {
    const event: DynamoDBStreamEvent = { Records: [] };

    await handler(event, {} as Context, jest.fn());

    expect(personalizeClientMock).not.toHaveReceivedCommand(PutUsersCommand);
  });

  it.each<{ eventName: DynamoEventName }>([
    { eventName: 'INSERT' },
    { eventName: 'MODIFY' }
  ])('handles $eventName', async ({ eventName }) => {
    const recordsCount = faker.number.int({ min: 1, max: 3 });

    personalizeClientMock.resetHistory();

    const now = new Date();

    await handler(
      mockDynamoStreamEvent(eventName, recordsCount, now),
      {} as Context,
      jest.fn()
    );

    expect(personalizeClientMock).toHaveReceivedCommandWith(PutUsersCommand, {
      datasetArn: '',
      users: new Array(recordsCount).fill({
        userId: USER_ID,
        properties: JSON.stringify({
          averageScore: 100,
          clarityScore: 2,
          courageScore: 3,
          energyScore: 4,
          influenceScore: 5,
          moodScore: 6,
          movementScore: 7,
          necessityScore: 8,
          nutritionScore: 9,
          productivityScore: 10,
          sleepScore: 11
        })
      })
    });
  });

  it('skips REMOVE ', async () => {
    const now = new Date();

    await handler(
      mockDynamoStreamEvent('REMOVE', 1, now),
      {} as Context,
      jest.fn()
    );

    expect(personalizeClientMock).toHaveReceivedCommandTimes(
      PutUsersCommand,
      0
    );
  });

  it('handles input records in batches', async () => {
    const now = new Date();
    const record = mockDynamoStreamRecord('INSERT', now);

    const event: DynamoDBStreamEvent = {
      Records: new Array(23).fill(record)
    };

    await handler(event, {} as Context, jest.fn());

    expect(personalizeClientMock).toHaveReceivedCommandTimes(
      PutUsersCommand,
      3
    );
  });
});

function mockDynamoStreamEvent(
  eventName: DynamoEventName,
  count: number,
  now: Date
): DynamoDBStreamEvent {
  const record = mockDynamoStreamRecord(eventName, now);

  return {
    Records: new Array(count).fill(record)
  };
}

function mockDynamoStreamRecord(
  eventName: DynamoEventName,
  now: Date
): DynamoDBRecord {
  const nowISO = now.toISOString();
  let record: any = {
    id: { S: '123' },
    owner: { S: `${USER_ID}::${USER_ID}` },

    // Intentionally float, should be converted to int
    averageScorePercentage: { N: '100.5' },
    clarityScore: { N: '2' },
    courageScore: { N: '3' },
    energyScore: { N: '4' },
    influenceScore: { N: '5' },
    moodScore: { N: '6' },
    movementScore: { N: '7' },
    necessityScore: { N: '8' },
    nutritionScore: { N: '9' },
    productivityScore: { N: '10' },
    sleepScore: { N: '11' },

    createdAt: { S: nowISO },
    updatedAt: { S: nowISO }
  };

  return {
    eventName,
    eventID: '1',
    dynamodb: {
      NewImage: ['INSERT', 'MODIFY'].includes(eventName) ? record : {},
      OldImage: record
    }
  };
}
