import { handler } from './handler';
import 'aws-sdk-client-mock-jest';
import { mockClient } from 'aws-sdk-client-mock';
import type { SQSEvent } from 'aws-lambda';
import {
  PersonalizeEventsClient,
  PutUsersCommand
} from '@aws-sdk/client-personalize-events';
import { RUDDER_STACK_EVENT, SQS_EVENT } from '../../tests/test-events';
import { deepCopy, jsonFromFile } from '../../tests/test-utils';
import { LifeScoreEvent, LifeScoreType } from './types';
import { RudderStackDetail } from '../types';

const USER_ID = 'a4a85458-1071-70cc-3973-9ec837a7f4ac';

const personalizeClientMock = mockClient(PersonalizeEventsClient);

describe('handler', () => {
  beforeEach(() => {
    personalizeClientMock.resetHistory();
  });

  it('handles event with empty records', async () => {
    const sqsEvent: SQSEvent = { Records: [] };

    await handler(sqsEvent);

    expect(personalizeClientMock).not.toHaveReceivedCommand(PutUsersCommand);
  });

  it('handles event with one record', async () => {
    const sqsEvent = mockSqsEvent();

    await handler(sqsEvent);

    expect(personalizeClientMock).toHaveReceivedCommandWith(PutUsersCommand, {
      datasetArn: '',
      users: new Array(1).fill({
        userId: USER_ID,
        properties: JSON.stringify({
          averageScore: 80,
          clarityScore: 1,
          courageScore: 2,
          energyScore: 3,
          influenceScore: 4,
          moodScore: 5,
          movementScore: 6,
          necessityScore: 7,
          nutritionScore: 8,
          productivityScore: 9,
          sleepScore: 10
        })
      })
    });
  });

  it('handles input records in batches', async () => {
    const sqsEvent = mockSqsEvent(23);

    await handler(sqsEvent);

    expect(personalizeClientMock).toHaveReceivedCommandTimes(
      PutUsersCommand,
      3
    );
  });

  test.each([
    { scoreType: LifeScoreType.MONTHLY },
    { scoreType: LifeScoreType.WHOLE_LIFE }
  ])('skips $scoreType life score event', async ({ scoreType }) => {
    const sqsEvent = mockSqsEvent(2, scoreType);

    await handler(sqsEvent);

    expect(personalizeClientMock).not.toHaveReceivedCommand(PutUsersCommand);
  });

  test.each([
    { eventName: 'Element Visible' },
    { eventName: 'lifescore_unknown_event' }
  ])(
    'skips $eventName that is not a life score event',
    async ({ eventName }) => {
      const sqsEvent = mockSqsEvent(2, LifeScoreType.DAILY, eventName);

      await handler(sqsEvent);

      expect(personalizeClientMock).not.toHaveReceivedCommand(PutUsersCommand);
    }
  );
});

function mockSqsEvent(
  count: number = 1,
  scoreType: LifeScoreType = LifeScoreType.DAILY,
  eventName: string = 'lifescore_completed'
): SQSEvent {
  const sqsEvent = deepCopy(SQS_EVENT);
  const rudderStackEvent = deepCopy(RUDDER_STACK_EVENT);
  const detail = jsonFromFile<RudderStackDetail<LifeScoreEvent>>(
    'life-score-event.json'
  );

  detail.event = eventName;
  detail.properties.score_type = scoreType;
  rudderStackEvent.detail = detail;

  sqsEvent.Records = new Array(count).fill({
    body: JSON.stringify(rudderStackEvent)
  });

  return sqsEvent;
}
