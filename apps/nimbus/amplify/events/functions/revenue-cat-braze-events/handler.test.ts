import { RevenueCatEvent } from '../../common/types/types-revenue-cat';
import { handler } from './handler';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { deepCopy, jsonFromFile } from '../../common/test/test-utils';
import {
  AWS_EVENT_BRIDGE_EVENT,
  SQS_EVENT
} from '../../common/test/test-payloads';
import { updateUserProfile } from '../../common/mutations/update-user-profile';
import { getRcCustomer } from '../../common/client/revenuecat-client';

jest.mock('axios');

jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      debug: jest.fn(),
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn()
    }))
  };
});

jest.mock('../../common/client/braze-client', () => {
  return {
    postBrazeUserTrack: jest.fn().mockResolvedValue({
      data: 'Braze response'
    })
  };
});

jest.mock('../../../utils/get-env-var-by-suffix', () => {
  return {
    getEnvVarBySuffix: jest.fn().mockResolvedValue('graphql_endpoint')
  };
});

jest.mock('../../common/client/revenuecat-client', () => {
  const now = new Date();
  return {
    ...jest.requireActual('../../common/client/revenuecat-client'),
    getRcCustomer: jest.fn(() => {
      return {
        activeEntitlementIds: ['entitlement-01', 'entitlement-02'],
        subscriptions: [
          {
            auto_renewal_status: 'will_renew',
            current_period_ends_at: now.getTime(),
            current_period_starts_at: now.getTime() - 1000 * 60 * 60 * 24,
            customer_id: 'customer-id',
            entitlements: {
              items: []
            },
            product_id: 'product-id',
            status: 'active',
            store: 'APP_STORE'
          }
        ]
      };
    })
  };
});

jest.mock('../../common/client/nimbus-client', () => {
  return {
    fetchProduct: jest.fn(() => {
      return {
        billingInterval: 'MONTH',
        businessUnit: 'GD',
        name: 'Apple Mastery monthly',
        priceId: 'com.growthday.app.mastery.monthly',
        productCategory: 'CORE_APP_SUBSCRIPTION',
        productId: 'com.growthday.app.mastery.monthly',
        productNamespace: '01_Mastery',
        store: 'APP_STORE'
      };
    })
  };
});

jest.mock('../../common/mutations/update-user-profile', () => {
  return {
    updateUserProfile: jest.fn()
  };
});

jest.mock('../../common/queries/get-user-id', () => {
  return {
    getUserIdsByUserUuid: jest.fn().mockResolvedValue(['user-id'])
  };
});

jest.mock('../../common/queries/get-user-profile', () => {
  return {
    getUserProfile: jest.fn().mockResolvedValue({
      owner: 'user-id',
      badges: {
        chpc: false,
        growthday: false,
        ultra: true
      }
    })
  };
});

const USER_ID = '4c6a8c7d-825f-4c19-b783-de13d1af28e8';

const userBadges = {
  chpc: false,
  growthday: false,
  ultra: true
};

const attributes = {
  external_id: USER_ID,
  email: 'johndoe@example.com',
  first_name: 'John Michael',
  last_name: 'Doe',
  phone: '+12345678900',
  active_entitlement_ids: ['entitlement-01', 'entitlement-02']
};

describe('handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    {
      rcEventType: 'INITIAL_PURCHASE',
      expectedType: 'initial_purchase'
    },
    {
      rcEventType: 'RENEWAL',
      expectedType: 'renewal'
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      expectedType: 'non_subscription_purchase'
    }
  ])(
    'should handle $rcEventType events as purchases',
    async ({ rcEventType, expectedType }) => {
      const sqsEvent = mockSqsRcEvent(rcEventType);

      const response = await handler(sqsEvent);

      expect(updateUserProfile).not.toHaveBeenCalled();

      expect(postBrazeUserTrack).toHaveBeenCalledWith(
        expect.objectContaining({
          attributes: [{ ...attributes, gd_membership_status: 'active' }],
          events: [
            expect.objectContaining({
              external_id: USER_ID,
              name: expectedType,
              time: '2024-09-17T15:00:00.000Z'
            })
          ],
          purchases: [
            expect.objectContaining({
              external_id: USER_ID,
              product_id: '01_Mastery',
              currency: 'USD',
              price: 29,
              quantity: 1,
              properties: expect.objectContaining({
                billing_interval: 'MONTH',
                source_price_id: 'com.growthday.app.mastery.monthly',
                source_product_id: 'com.growthday.app.mastery.monthly',
                store: 'APP_STORE',
                type: expectedType
              }),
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
      expectedType: 'expiration',
      expectedMembershipStatus: 'active'
    },
    {
      rcEventType: 'BILLING_ISSUE',
      periodType: 'NORMAL',
      expectedType: 'billing_issue',
      expectedMembershipStatus: 'active'
    },
    {
      rcEventType: 'PRODUCT_CHANGE',
      periodType: 'NORMAL',
      expectedType: 'product_change'
    }
  ])(
    'should handle $rcEventType events as custom events',
    async ({ rcEventType, periodType, expectedType }) => {
      const sqsEvent = mockSqsRcEvent(rcEventType, periodType);

      const response = await handler(sqsEvent);

      expect(updateUserProfile).not.toHaveBeenCalled();

      expect(postBrazeUserTrack).toHaveBeenCalledWith(
        expect.objectContaining({
          attributes: [
            {
              ...attributes,
              gd_membership_status: 'active'
            }
          ],
          events: [
            expect.objectContaining({
              external_id: USER_ID,
              name: expectedType,
              time: '2024-09-17T15:00:00.000Z'
            })
          ],
          purchases: []
        })
      );

      expect(response.statusCode).toBe(200);
    }
  );

  it('should handle TRANSFER for both from and to users', async () => {
    const sqsEvent = mockSqsRcTransformEvent();

    const response = await handler(sqsEvent);

    expect(updateUserProfile).not.toHaveBeenCalled();

    expect(postBrazeUserTrack).toHaveBeenCalledWith({
      attributes: [
        {
          active_entitlement_ids: ['entitlement-01', 'entitlement-02'],
          external_id: '4c6a8c7d-825f-4c19-b783-de13d1af28e8',
          gd_membership_status: 'active'
        },
        {
          active_entitlement_ids: ['entitlement-01', 'entitlement-02'],
          external_id: '225bcb77-fa3b-4a9b-b158-d6724a181d12',
          gd_membership_status: 'active'
        }
      ],
      events: [],
      purchases: []
    });

    expect(response.statusCode).toBe(200);
  });

  it('should not send custom or purchase events for PROMOTIONAL', async () => {
    const sqsEvent = mockSqsRcEvent(
      'NON_RENEWING_PURCHASE',
      'PROMOTIONAL',
      'PROMOTIONAL'
    );

    const response = await handler(sqsEvent);

    expect(postBrazeUserTrack).toHaveBeenCalledWith(
      expect.objectContaining({
        attributes: [{ ...attributes }],
        events: [],
        purchases: []
      })
    );

    expect(response.statusCode).toBe(200);
  });

  test.each([
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlement: '03_CHPC_ACTIVE',
      activeEntitlementIds: ['03_CHPC_ACTIVE'],
      expectedBadges: { chpc: true, ultra: false }
    },
    {
      rcEventType: 'EXPIRATION',
      entitlement: '03_CHPC_ACTIVE',
      activeEntitlementIds: ['03_CHPC_ACTIVE'],
      expectedBadges: { chpc: true, ultra: false }
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlement: '06_ULTRA',
      activeEntitlementIds: ['03_CHPC_ACTIVE', '06_ULTRA'],
      expectedBadges: { chpc: true, ultra: true }
    },
    {
      rcEventType: 'NON_RENEWING_PURCHASE',
      entitlement: '06_ULTRA',
      activeEntitlementIds: ['03_CHPC_ACTIVE', '06_ULTRA'],
      expectedBadges: { chpc: true, ultra: true }
    }
  ])(
    'should set badge for $rcEventType and entitlement $entitlement',
    async ({
      rcEventType,
      entitlement,
      activeEntitlementIds,
      expectedBadges
    }) => {
      (
        getRcCustomer as jest.MockedFunction<typeof getRcCustomer>
      ).mockResolvedValueOnce({
        activeEntitlementIds,
        subscriptions: []
      });

      const sqsEvent = mockSqsRcEvent(
        rcEventType,
        'PROMOTIONAL',
        'PROMOTIONAL',
        entitlement
      );

      const response = await handler(sqsEvent);

      expect(updateUserProfile).toHaveBeenCalledWith({
        owner: 'user-id',
        badges: { ...userBadges, ...expectedBadges }
      });

      expect(response.statusCode).toBe(200);
    }
  );
});

function mockSqsRcEvent(
  rcEventType: string,
  periodType: string = 'NORMAL',
  store: string = 'APP_STORE',
  entitlementId: string = 'com.growthday.app.mastery.monthly'
): any {
  const rcEvent: RevenueCatEvent = jsonFromFile('rc-event.json');
  rcEvent.event = rcEventType;
  rcEvent.properties.entitlementIds = [entitlementId];
  rcEvent.properties.periodType = periodType;
  rcEvent.properties.store = store;

  return mockSqsEvent(rcEvent);
}

function mockSqsRcTransformEvent(): any {
  const rcEvent: RevenueCatEvent = jsonFromFile('rc-transform-event.json');
  return mockSqsEvent(rcEvent);
}

function mockSqsEvent(rcEvent: RevenueCatEvent): any {
  const sqsEvent = deepCopy(SQS_EVENT);
  const awsEventBridgeEvent = deepCopy(AWS_EVENT_BRIDGE_EVENT);

  awsEventBridgeEvent.detail = rcEvent;
  sqsEvent.Records[0].body = JSON.stringify(awsEventBridgeEvent);

  return sqsEvent;
}
