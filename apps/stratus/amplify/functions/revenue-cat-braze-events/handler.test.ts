import { SQSEvent } from 'aws-lambda';
import * as path from 'path';
import * as fs from 'fs';
import { RevenueCatEvent, RudderStackEvent } from './types-revenue-cat';
import { handler } from './handler';
import { deepCopy } from '../test/test-utils';
import { postBrazeUserTrack } from './client/braze-client';

jest.mock('axios');
jest.mock('./client/braze-client', () => {
  return {
    postBrazeUserTrack: jest.fn().mockResolvedValue({
      data: 'Braze response'
    })
  };
});
jest.mock('./client/revenuecat-client', () => {
  return {
    getRcCustomer: jest.fn(() => {
      return {
        activeEntitlementIds: ['entitlement-01', 'entitlement-02']
      };
    })
  };
});

const USER_ID = '4c6a8c7d-825f-4c19-b783-de13d1af28e8';

const attributes = {
  email: 'johndoe@example.com',
  active_entitlement_ids: ['entitlement-01', 'entitlement-02'],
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
    {
      rcEventType: 'INITIAL_PURCHASE',
      expectedType: 'initial_purchase',
      membershipStatus: 'active'
    },
    {
      rcEventType: 'RENEWAL',
      expectedType: 'renewal',
      membershipStatus: 'active'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      expectedType: 'non_subscription_purchase',
      membershipStatus: undefined
    }
  ])(
    'should handle $rcEventType events as purchases',
    async ({ rcEventType, expectedType, membershipStatus }) => {
      const sqsEvent = mockSqsEvent(rcEventType);
      const attrs = deepCopy(attributes);
      if (membershipStatus) {
        attrs['gd_membership_status'] = membershipStatus;
      }

      const response = await handler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith(
        expect.objectContaining({
          attributes: [attrs],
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
      expectedType: 'trial_started',
      membershipStatus: 'trial'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'TRIAL',
      expectedType: 'trial_cancelled',
      membershipStatus: 'cancelled_trial'
    },
    {
      rcEventType: 'CANCELLATION',
      periodType: 'NORMAL',
      expectedType: 'cancellation',
      membershipStatus: 'cancelled'
    },
    {
      rcEventType: 'UNCANCELLATION',
      periodType: 'NORMAL',
      expectedType: 'uncancellation',
      membershipStatus: 'active'
    },
    {
      rcEventType: 'SUBSCRIPTION_PAUSED',
      periodType: 'NORMAL',
      expectedType: 'subscription_paused',
      membershipStatus: 'paused'
    },
    {
      rcEventType: 'EXPIRATION',
      periodType: 'NORMAL',
      expectedType: 'expiration',
      membershipStatus: 'expired'
    },
    {
      rcEventType: 'BILLING_ISSUE',
      periodType: 'NORMAL',
      expectedType: 'billing_issue',
      membershipStatus: 'grace_period'
    },
    {
      rcEventType: 'PRODUCT_CHANGE',
      periodType: 'NORMAL',
      expectedType: 'product_change',
      membershipStatus: 'active'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      expectedType: 'non_subscription_purchase',
      periodType: 'PROMOTIONAL',
      store: 'PROMOTIONAL',
      membershipStatus: undefined
    }
  ])(
    'should handle $rcEventType events as custom events',
    async ({
      rcEventType,
      periodType,
      store,
      expectedType,
      membershipStatus
    }) => {
      const sqsEvent = mockSqsEvent(rcEventType, periodType, store);
      const attrs = deepCopy(attributes);
      if (membershipStatus) {
        attrs['gd_membership_status'] = membershipStatus;
      }

      const response = await handler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith(
        expect.objectContaining({
          attributes: [attrs],
          events: [
            expect.objectContaining({
              external_id: USER_ID,
              name: expectedType,
              app_id: 'app2d5eebb13a',
              time: '2024-09-17T15:00:00.000Z'
            })
          ],
          purchases: []
        })
      );

      expect(response.statusCode).toBe(200);
    }
  );
});

function mockSqsEvent(
  rcEventType: string,
  periodType: string = 'NORMAL',
  store: string = 'APPLE'
): any {
  const revenueCatEvent: RevenueCatEvent = jsonFromFile(
    'revenue-cat-event.json'
  );
  const rudderStackEvent: RudderStackEvent = jsonFromFile(
    'rudder-stack-event.json'
  );

  const sqsEvent: SQSEvent = jsonFromFile('sqs-event.json');

  revenueCatEvent.event = rcEventType;
  revenueCatEvent.properties.periodType = periodType;
  revenueCatEvent.properties.store = store;

  rudderStackEvent.detail = revenueCatEvent;
  sqsEvent.Records[0].body = JSON.stringify(rudderStackEvent);

  return sqsEvent;
}

function jsonFromFile<T>(fileName: string): T {
  const dataPath = path.join(__dirname, '..', 'test', 'data', fileName);
  const json = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(json);
}
