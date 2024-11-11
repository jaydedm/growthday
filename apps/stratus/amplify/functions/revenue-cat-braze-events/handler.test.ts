import { SQSEvent } from 'aws-lambda';
import * as path from 'path';
import * as fs from 'fs';
import { RevenueCatEvent, RudderStackEvent } from './types-revenue-cat';
import { postBrazeUserTrack } from './utils';
import { handler } from './handler';

jest.mock('axios');
jest.mock('./utils', () => {
  return {
    ...jest.requireActual('./utils'),
    postBrazeUserTrack: jest.fn().mockResolvedValue({
      data: 'Braze response'
    })
  };
});

const USER_ID = '4c6a8c7d-825f-4c19-b783-de13d1af28e8';

const attributes = {
  email: 'johndoe@example.com',
  active_entitlement_ids: [
    'com.growthday.app.standard.annual',
    'rc_promo_01_MASTERY'
  ],
  external_id: USER_ID,
  first_name: 'John Michael',
  last_name: 'Doe',
  phone: '+12345678900'
};

describe('handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    { rcEventType: 'INITIAL_PURCHASE', expectedType: 'initial_purchase' },
    { rcEventType: 'RENEWAL', expectedType: 'renewal' },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      expectedType: 'non_subscription_purchase'
    }
  ])(
    'should handle $rcEventType events as purchases',
    async ({ rcEventType, expectedType }) => {
      const sqsEvent = mockSqsEvent(rcEventType);

      const response = await handler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith(
        expect.objectContaining({
          attributes: [attributes],
          events: [
            expect.objectContaining({
              external_id: USER_ID,
              name: expectedType,
              app_id: 'app2d5eebb13a',
              time: '2024-09-17T15:00:00.000Z'
            })
          ],
          purchases: [
            expect.objectContaining({
              external_id: USER_ID,
              app_id: 'app2d5eebb13a',
              product_id: 'com.growthday.app.mastery.monthly',
              currency: 'USD',
              price: 29,
              quantity: 1,
              properties: expect.objectContaining({ type: expectedType }),
              time: '2024-09-16T16:06:00.000Z'
            })
          ]
        })
      );

      expect(response.statusCode).toBe(200);
    }
  );

  test.each([
    {
      rcEventType: 'INITIAL_PURCHASE',
      periodType: 'TRIAL',
      expectedType: 'trial_started'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'TRIAL',
      expectedType: 'trial_cancelled'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'NORMAL',
      expectedType: 'cancellation'
    },
    {
      rcEventType: 'UNCANCELLATION',
      periodType: 'NORMAL',
      expectedType: 'uncancellation'
    },
    {
      rcEventType: 'SUBSCRIPTION_PAUSED',
      periodType: 'NORMAL',
      expectedType: 'subscription_paused'
    },
    {
      rcEventType: 'EXPIRATION',
      periodType: 'NORMAL',
      expectedType: 'expiration'
    },
    {
      rcEventType: 'BILLING_ISSUE',
      periodType: 'NORMAL',
      expectedType: 'billing_issue'
    },
    {
      rcEventType: 'PRODUCT_CHANGE',
      periodType: 'NORMAL',
      expectedType: 'product_change'
    }
  ])(
    'should handle $rcEventType events as custom events',
    async ({ rcEventType, periodType, expectedType }) => {
      const sqsEvent = mockSqsEvent(rcEventType, periodType);

      const response = await handler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith(
        expect.objectContaining({
          attributes: [attributes],
          events: [
            expect.objectContaining({
              external_id: USER_ID,
              name: expectedType,
              app_id: 'app2d5eebb13a',
              time: '2024-09-17T15:00:00.000Z'
            })
          ]
        })
      );

      expect(response.statusCode).toBe(200);
    }
  );
});

function mockSqsEvent(rcEventType: string, periodType: string = 'NORMAL'): any {
  const revenueCatEvent: RevenueCatEvent = jsonFromFile(
    'revenue-cat-event.json'
  );
  const rudderStackEvent: RudderStackEvent = jsonFromFile(
    'rudder-stack-event.json'
  );

  const sqsEvent: SQSEvent = jsonFromFile('sqs-event.json');

  revenueCatEvent.event = rcEventType;
  revenueCatEvent.properties.periodType = periodType;

  rudderStackEvent.detail = revenueCatEvent;
  sqsEvent.Records[0].body = JSON.stringify(rudderStackEvent);

  return sqsEvent;
}

function jsonFromFile<T>(fileName: string): T {
  const dataPath = path.join(__dirname, '..', 'test', 'data', fileName);
  const json = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(json);
}
