import { SQSEvent } from 'aws-lambda';
import {
  PartnerEvent,
  PartnerEventType
} from '../../common/types/types-partner';
import { RudderEvent } from '../../common/types/types-rudder';
import {
  AWS_EVENT_BRIDGE_EVENT,
  RUDDER_SIMPLE_EVENT,
  SQS_EVENT
} from '../../common/test/test-payloads';
import { handler } from './handler';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import {
  createUserSubscription,
  createUserTransaction
} from '../../common/client/nimbus-client';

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

jest.mock('../../../utils/get-env-var-by-suffix', () => {
  return {
    getEnvVarBySuffix: jest.fn().mockResolvedValue('graphql_endpoint')
  };
});

jest.mock('../../common/client/revenuecat-v1-client', () => {
  return {
    grantEntitlement: jest.fn().mockResolvedValue({
      data: 'Braze response'
    }),
    updateCustomerAttributes: jest.fn().mockResolvedValue({})
  };
});

jest.mock('../../common/client/nimbus-client', () => {
  return {
    fetchProduct: jest.fn(() => {
      return {
        billingInterval: 'MONTH',
        businessUnit: 'BODI',
        id: 'product-dynamo-id',
        entitlements: [
          {
            identifier: '01_MASTERY',
            revenueCatEntitlementId: ''
          }
        ],
        name: 'BODi Mastery monthly',
        priceId: null,
        productCategory: 'CORE_APP_SUBSCRIPTION',
        productId: 'MDUSGDAYALL301',
        productNamespace: '01_Mastery',
        store: 'BODI'
      };
    }),
    fetchUserIdByUuid: jest.fn(() => {
      return {
        owner: USER_ID
      };
    }),
    fetchUserSubscription: jest.fn(() => {}),
    createUserSubscription: jest.fn(() => {
      return {
        id: 'user-subscription-dynamo-id'
      };
    }),
    createUserTransaction: jest.fn(() => {})
  };
});

jest.mock('../../common/client/braze-client', () => {
  return {
    postBrazeUserTrack: jest.fn().mockResolvedValue({
      data: 'Braze response'
    })
  };
});

const USER_ID = 'user-id';
const USER_UUID = 'user-uuid';
const NOW = new Date();

const partnerSyncEvent: PartnerEvent = {
  event: PartnerEventType.SYNC_PURCHASE,
  partnerId: 'bodi',
  sku: 'MDUSGDAYALL301',
  subscriptionId: 'STORE_12345',
  subscriptionStart: 1735693200, //2025-01-01
  subscriptionRenewed: undefined,
  subscriptionEnd: 1739581200,
  userUuid: USER_UUID,
  userProfile: {
    firstName: 'Alice',
    lastName: 'Doe',
    email: 'alice.doe@growthday.com',
    updateAttributesInRc: false
  }
};

describe('handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    {
      subscriptionRenewed: undefined,
      subscriptionEnd: shiftDays(NOW, 1),
      expectedStatus: 'ACTIVE',
      expectedType: 'INITIAL_PURCHASE'
    },
    {
      subscriptionRenewed: 1738371600,
      subscriptionEnd: shiftDays(NOW, -1),
      expectedStatus: 'EXPIRED',
      expectedType: 'RENEWAL'
    }
  ])(
    'should process sync event for $expectedType with $expectedStatus status',
    async ({
      subscriptionRenewed,
      subscriptionEnd,
      expectedStatus,
      expectedType
    }) => {
      const expiryTimestampInSeconds = Math.floor(
        subscriptionEnd.getTime() / 1000
      );
      const expiryDate = new Date(expiryTimestampInSeconds * 1000);

      partnerSyncEvent.subscriptionEnd = expiryTimestampInSeconds;
      partnerSyncEvent.subscriptionRenewed = subscriptionRenewed;

      const sqsEvent = mockSqsEvent(partnerSyncEvent);

      await handler(sqsEvent);

      const expectedTime = subscriptionRenewed
        ? '2025-02-01T01:00:00.000Z'
        : '2025-01-01T01:00:00.000Z';
      const expectedTimestamp = subscriptionRenewed
        ? 1738371600000
        : 1735693200000;

      // Check the user was granted entitlement in RC
      expect(grantEntitlement).toHaveBeenCalledWith(USER_UUID, '01_MASTERY', {
        endTime: expiryTimestampInSeconds * 1000
      });

      // Check the UserSubscription was created
      expect(createUserSubscription).toHaveBeenCalledWith({
        expirationDate: expiryDate.toISOString(),
        owner: 'user-id',
        productId: 'product-dynamo-id',
        purchaseDate: '2025-01-01T01:00:00.000Z',
        renewalDate: subscriptionRenewed ? '2025-02-01T01:00:00.000Z' : null,
        status: expectedStatus,
        subscriptionId: 'STORE_12345'
      });

      // Check the UserTransaction was created
      expect(createUserTransaction).toHaveBeenCalledWith({
        owner: 'user-id',
        currency: 'USD',
        price: 499,
        productId: 'product-dynamo-id',
        store: 'BODI',
        transactionDate: expectedTime,
        type: expectedType,
        userSubscriptionId: 'user-subscription-dynamo-id'
      });

      // Check the correct event was sent to Braze
      expect(postBrazeUserTrack).toHaveBeenCalledWith({
        attributes: [
          {
            email: 'alice.doe@growthday.com',
            external_id: 'user-uuid',
            first_name: 'Alice',
            last_name: 'Doe',
            phone: undefined,
            user_alias: {
              alias_label: 'email',
              alias_name: 'alice.doe@growthday.com'
            }
          }
        ],
        events: [
          {
            email: 'alice.doe@growthday.com',
            external_id: 'user-uuid',
            name: expectedType.toLowerCase(),
            properties: {
              billing_interval: 'MONTH',
              business_unit: 'BODI',
              category: 'CORE_APP_SUBSCRIPTION',
              currency: 'USD',
              environment: 'PRODUCTION',
              event_timestamp_ms: expectedTimestamp,
              price: 499,
              product_id: '01_Mastery',
              source_price_id: null,
              source_product_id: 'MDUSGDAYALL301',
              store: 'BODI',
              type: expectedType.toLowerCase()
            },
            time: expectedTime
          }
        ],
        purchases: [
          {
            currency: 'USD',
            external_id: 'user-uuid',
            price: 499,
            product_id: '01_Mastery',
            quantity: 1,
            properties: {
              billing_interval: 'MONTH',
              business_unit: 'BODI',
              category: 'CORE_APP_SUBSCRIPTION',
              period_type: 'NORMAL',
              price_in_purchased_currency: 499,
              source_price_id: null,
              source_product_id: 'MDUSGDAYALL301',
              store: 'BODI',
              type: expectedType.toLowerCase()
            },
            time: expectedTime
          }
        ]
      });

      expect(updateCustomerAttributes).not.toHaveBeenCalled();
    }
  );
});

function shiftDays(date: Date, days: number): Date {
  const newDate = new Date();
  newDate.setDate(date.getDate() + days);
  return newDate;
}

function mockSqsEvent(event: PartnerEvent): any {
  const sqsEvent: SQSEvent = SQS_EVENT;
  const eventBridgeEvent = AWS_EVENT_BRIDGE_EVENT;
  const rudderEvent: RudderEvent<any, string, any> = RUDDER_SIMPLE_EVENT;

  rudderEvent.event = event.event;
  rudderEvent.properties = event;
  rudderEvent.userId = USER_UUID;

  eventBridgeEvent.detail = rudderEvent;
  sqsEvent.Records[0].body = JSON.stringify(eventBridgeEvent);

  return sqsEvent;
}
