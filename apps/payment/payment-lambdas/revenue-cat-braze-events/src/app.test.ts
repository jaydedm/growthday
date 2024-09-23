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
    'should handle $rcEventType events',
    async ({ rcEventType }) => {
      const sqsEvent = mockSqsEvent(rcEventType);

      const response = await lambdaHandler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith({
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
