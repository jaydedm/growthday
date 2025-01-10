import {
  getElementIdsForSession,
  putInteractionEventToDynamo
} from './interaction-session';
import {
  DynamoDBClient,
  PutItemCommandInput,
  QueryCommandInput
} from '@aws-sdk/client-dynamodb';

import { mockClient } from 'aws-sdk-client-mock';
import dayjs from 'dayjs';
import { createRudderStackEvent } from '../../../tests/fixtures/rudderstack-fixture';
import { RudderEventName, RudderEventType } from '../../types';

const SESSION_ID = 'test-session-id';
const TEST_RESPONSE = {
  Items: [
    {
      sessionId: { S: SESSION_ID },
      elementId: { S: 'element-01' }
    },
    {
      sessionId: { S: SESSION_ID },
      elementId: { S: '' }
    },
    {
      sessionId: { S: SESSION_ID },
      elementId: { S: 'element-03' }
    }
  ]
};

const dynamoMock = mockClient(DynamoDBClient);

describe('getElementIdsForSession', () => {
  beforeEach(() => {
    dynamoMock.resetHistory();
  });

  it('retrieves the element IDs', async () => {
    dynamoMock.resolvesOnce(TEST_RESPONSE);

    const result = await getElementIdsForSession(SESSION_ID);

    const params = dynamoMock.call(0).firstArg.input as QueryCommandInput;

    expect(params.ExpressionAttributeValues).toEqual({
      ':sessionId': {
        S: SESSION_ID
      }
    });
    expect(params.KeyConditionExpression).toEqual(`sessionId = :sessionId`);
    expect(result).toEqual(['element-01', 'element-03']);
  });
});

describe('putInteractionEventToDynamo', () => {
  beforeEach(() => {
    dynamoMock.resetHistory();
  });

  it('stores interaction events', async () => {
    dynamoMock.resolvesOnce(TEST_RESPONSE);

    const event = createRudderStackEvent(
      'mobile',
      {
        element_id: 'element-01',
        interactionSessionId: 'session-id'
      },
      RudderEventName.CLICK,
      RudderEventType.TRACK
    );

    await putInteractionEventToDynamo(event.detail);

    const params = dynamoMock.call(0).firstArg.input as PutItemCommandInput;

    expect(params.Item?.elementId.S).toEqual('element-01');
    expect(params.Item?.sessionId.S).toEqual('session-id');
    expect(parseInt(params.Item?.ttl.N ?? '')).toBeLessThan(
      dayjs().add(10, 'hour').add(1, 'second').unix()
    );
    expect(params.Item?.userId.S).toEqual('user-id');
  });
});
