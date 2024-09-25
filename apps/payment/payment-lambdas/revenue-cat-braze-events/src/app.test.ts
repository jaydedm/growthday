import { lambdaHandler } from './app';
import { SQSEvent } from 'aws-lambda';
import * as path from 'path';
import * as fs from 'fs';
import { RevenueCatEvent, RudderStackEvent } from './types-revenue-cat';
import { postBrazeUserTrack } from './utils';

jest.mock('axios');
jest.mock('./utils', () => {
  return {
    postBrazeUserTrack: jest.fn().mockResolvedValue({
      data: 'Braze response'
    })
  };
});

describe('lambdaHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([{ rcEventType: 'INITIAL_PURCHASE' }, { rcEventType: 'RENEWAL' }])(
    'should handle $rcEventType events as purchases',
    async ({ rcEventType }) => {
      const sqsEvent = mockSqsEvent(rcEventType);

      const response = await lambdaHandler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith({
        events: [],
        purchases: [
          {
            external_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
            product_id: 'prod_Jz7yRdA1fYmXk0',
            currency: 'USD',
            price: 29,
            time: '2024-09-17T15:00:00.000Z'
          }
        ]
      });

      expect(response.statusCode).toBe(200);
    }
  );

  test.each([
    { rcEventType: 'TRIAL_STARTED' },
    { rcEventType: 'TRIAL_CONVERTED' },
    { rcEventType: 'TRIAL_CANCELLED' },
    { rcEventType: 'CANCELLATION' },
    { rcEventType: 'UNCANCELLATION' },
    { rcEventType: 'NON_SUBSCRIPTION_PURCHASE' },
    { rcEventType: 'SUBSCRIPTION_PAUSED' },
    { rcEventType: 'EXPIRATION' },
    { rcEventType: 'BILLING_ISSUE' },
    { rcEventType: 'PRODUCT_CHANGE' }
  ])(
    'should handle $rcEventType events as custom events',
    async ({ rcEventType }) => {
      const sqsEvent = mockSqsEvent(rcEventType);

      const response = await lambdaHandler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith({
        events: [
          {
            name: rcEventType.toLowerCase(),
            external_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
            app_id: 'app2d5eebb13a',
            properties: {
              product_id: 'prod_Jz7yRdA1fYmXk0',
              store: 'STRIPE',
              revenue: 29
            },
            time: '2024-09-17T15:00:00.000Z'
          }
        ],
        purchases: []
      });

      expect(response.statusCode).toBe(200);
    }
  );
});

function mockSqsEvent(rcEventType: string): any {
  const revenueCatEvent: RevenueCatEvent = jsonFromFile(
    'revenue-cat-event.json'
  );
  const rudderStackEvent: RudderStackEvent = jsonFromFile(
    'rudder-stack-event.json'
  );
  const sqsEvent: SQSEvent = jsonFromFile('sqs-event.json');

  revenueCatEvent.event = rcEventType;
  rudderStackEvent.Detail = JSON.stringify(revenueCatEvent);
  sqsEvent.Records[0].body = JSON.stringify(rudderStackEvent);

  return sqsEvent;
}

function jsonFromFile<T>(fileName: string): T {
  const dataPath = path.join(__dirname, '..', 'test', 'data', fileName);
  const json = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(json);
}
