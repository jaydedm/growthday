import { handler } from './handler';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { jsonFromFile, mockSqsEvent } from '../../common/test/test-utils';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { Stripe } from 'stripe';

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

jest.mock('../../common/client/stripe-client', () => {
  return {
    stripeClient: {
      customers: {
        retrieve: jest.fn().mockResolvedValue({
          id: 'cust_12345',
          email: 'alice.doe@growthday.com'
        })
      },
      create: jest.fn(() =>
        Promise.resolve({
          id: 'cust_123',
          name: 'Jest_User',
          currency: 'sgd',
          description: 'Jest User Account created'
        })
      )
    }
  };
});

jest.mock('../../common/client/cognito-client', () => {
  return {
    fetchUserProfileFromCognitoByEmail: jest.fn().mockResolvedValue({
      email: 'alice.doe@growthday.com',
      familyName: 'Doe',
      givenName: 'Alice',
      phoneNumber: '+1234567890',
      uuid: 'user-uuid'
    })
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

jest.mock('../../common/client/revenuecat-client', () => {
  return {
    getActiveEntitlements: jest
      .fn()
      .mockResolvedValue(['02_PRODUCTIVITY_MASTERCLASS'])
  };
});

jest.mock('../../common/client/nimbus-client', () => {
  return {
    fetchProduct: jest.fn(() => {
      return {
        billingInterval: 'ONE_TIME',
        businessUnit: 'GD',
        id: 'product-dynamo-id',
        entitlements: [
          {
            identifier: '02_PRODUCTIVITY_MASTERCLASS',
            revenueCatEntitlementId: ''
          }
        ],
        name: 'Productivity Masterclass',
        priceId: 'price_1LS5D3FBHm5Si8uCw1IkjxIO',
        productCategory: 'COURSES',
        productId: 'prod_M6bMCrzBWvDyvj',
        productNamespace: '02_ProductivityMasterclass',
        store: 'STRIPE_GROWTHDAYINC'
      };
    }),
    fetchUserIdByUuid: jest.fn(() => {
      return {
        owner: USER_ID
      };
    })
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
const EVENT_CREATED = Math.floor(new Date().getTime() / 1000);
const TIMESTAMP = new Date(EVENT_CREATED * 1000);

describe('handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    {
      subscriptionRenewed: undefined,
      expectedStatus: 'ACTIVE',
      expectedType: 'INITIAL_PURCHASE'
    }
  ])(
    'should process stripe webhook event with $expectedStatus status',
    async () => {
      const stripeEvent = jsonFromFile<Stripe.EventBase>(
        'stripe-invoice-paid-event.json'
      );
      stripeEvent.created = EVENT_CREATED;
      const sqsEvent = mockSqsEvent(stripeEvent);

      await handler(sqsEvent);

      // Check the user was granted entitlement in RC
      expect(grantEntitlement).toHaveBeenCalledWith(
        USER_UUID,
        '02_PRODUCTIVITY_MASTERCLASS',
        'lifetime'
      );

      // Check the customer attributes are updated in RC
      expect(updateCustomerAttributes).toHaveBeenCalledWith({
        email: 'alice.doe@growthday.com',
        familyName: 'Doe',
        givenName: 'Alice',
        phoneNumber: '+1234567890',
        uuid: USER_UUID
      });

      // Check the correct event was sent to Braze
      expect(postBrazeUserTrack).toHaveBeenCalledWith({
        attributes: [
          {
            active_entitlement_ids: ['02_PRODUCTIVITY_MASTERCLASS'],
            email: 'alice.doe@growthday.com',
            external_id: USER_UUID,
            first_name: 'Alice',
            last_name: 'Doe',
            phone: '+1234567890'
          }
        ],
        events: [
          {
            external_id: USER_UUID,
            email: 'alice.doe@growthday.com',
            name: 'non_subscription_purchase',
            properties: {
              billing_interval: 'ONE_TIME',
              business_unit: 'GD',
              campaign_id: 'pmc',
              category: 'COURSES',
              event_timestamp_ms: TIMESTAMP.getTime(),
              environment: 'PRODUCTION',
              offering_stack_id: 'pmc',
              product_id: '02_ProductivityMasterclass',
              source_price_id: 'price_1LS5D3FBHm5Si8uCw1IkjxIO',
              source_product_id: 'prod_M6bMCrzBWvDyvj',
              store: 'STRIPE_GROWTHDAYINC',
              type: 'non_subscription_purchase'
            },
            time: TIMESTAMP.toISOString()
          }
        ],
        purchases: [
          {
            external_id: USER_UUID,
            email: 'alice.doe@growthday.com',
            currency: 'USD',
            price: 10,
            product_id: '02_ProductivityMasterclass',
            quantity: 1,
            properties: {
              billing_interval: 'ONE_TIME',
              business_unit: 'GD',
              campaign_id: 'pmc',
              category: 'COURSES',
              offering_stack_id: 'pmc',
              period_type: 'NORMAL',
              price_in_purchased_currency: 10,
              source_price_id: 'price_1LS5D3FBHm5Si8uCw1IkjxIO',
              source_product_id: 'prod_M6bMCrzBWvDyvj',
              store: 'STRIPE_GROWTHDAYINC',
              transaction_id: 'in_12345',
              type: 'non_subscription_purchase'
            },
            time: TIMESTAMP.toISOString()
          }
        ]
      });
    }
  );
});
