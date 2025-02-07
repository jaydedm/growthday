import { handler } from './handler';
import { postBrazeUserTrack } from '../../common/client/braze-client';
import { jsonFromFile, mockSqsEvent } from '../../common/test/test-utils';
import {
  grantEntitlement,
  updateCustomerAttributes
} from '../../common/client/revenuecat-v1-client';
import { Stripe } from 'stripe';
import {
  PRODUCTIVITY_MASTERCLASS,
  STRIPE_MASTERY
} from '../../common/test/test-products';
import { plusOneDay } from '../../common/test/test-time-utils';
import { ONE_DAY_IN_SECONDS } from '../../common/utils/stripe';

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
  const stripeSubscription = jest
    .requireActual('../../common/test/test-utils')
    .jsonFromFile('stripe-subscription.json');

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
      ),
      subscriptions: {
        retrieve: jest.fn().mockResolvedValue(stripeSubscription)
      }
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
      .mockResolvedValue(['01_MASTERY', '02_PRODUCTIVITY_MASTERCLASS'])
  };
});

jest.mock('../../common/client/nimbus-client', () => {
  return {
    fetchProduct: jest
      .fn()
      .mockImplementation((store: string, productId: string) => {
        if (store !== 'STRIPE_GROWTHDAYINC') {
          throw new Error(`Invalid test store: ${store}`);
        }
        switch (productId) {
          case 'prod_OdbFXaTjkcFwLF':
            return STRIPE_MASTERY;
          case 'prod_M6bMCrzBWvDyvj':
            return PRODUCTIVITY_MASTERCLASS;
        }
        throw new Error(`Unknown product: ${productId} for store: ${store}`);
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

const rcCustomerAttributes = {
  email: 'alice.doe@growthday.com',
  familyName: 'Doe',
  givenName: 'Alice',
  phoneNumber: '+1234567890',
  uuid: USER_UUID
};

const brazeUserAttributes = {
  email: 'alice.doe@growthday.com',
  external_id: USER_UUID,
  first_name: 'Alice',
  last_name: 'Doe',
  phone: '+1234567890'
};

describe('handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle stripe event for trial_conversion', async () => {
    const stripeEvent = jsonFromFile<Stripe.EventBase>(
      'stripe-invoice-trial-conversion-event.json'
    );
    stripeEvent.created = EVENT_CREATED;
    const sqsEvent = mockSqsEvent(stripeEvent);

    await handler(sqsEvent);

    // Check the user was granted entitlement in RC
    expect(grantEntitlement).toHaveBeenCalledWith(USER_UUID, '01_MASTERY', {
      endTime: 1740433139000
    });

    // Check the customer attributes are updated in RC
    expect(updateCustomerAttributes).toHaveBeenCalledWith(rcCustomerAttributes);

    // Check the correct event was sent to Braze
    expect(postBrazeUserTrack).toHaveBeenCalledWith({
      attributes: [
        {
          active_entitlement_ids: ['01_MASTERY', '02_PRODUCTIVITY_MASTERCLASS'],
          gd_membership_status: 'active',
          ...brazeUserAttributes
        }
      ],
      events: [
        {
          external_id: USER_UUID,
          email: 'alice.doe@growthday.com',
          name: 'trial_converted',
          properties: {
            billing_interval: 'MONTH',
            business_unit: 'GD',
            campaign_id: 'monthly-trial',
            category: 'CORE_APP_SUBSCRIPTION',
            event_timestamp_ms: TIMESTAMP.getTime(),
            environment: 'PRODUCTION',
            offering_stack_id: 'monthly-trial',
            product_id: '01_Mastery',
            source_price_id: 'price_1NqK73FBHm5Si8uCWdib7qiV',
            source_product_id: 'prod_OdbFXaTjkcFwLF',
            store: 'STRIPE_GROWTHDAYINC',
            type: 'trial_converted'
          },
          time: TIMESTAMP.toISOString()
        }
      ],
      purchases: [
        {
          external_id: USER_UUID,
          email: 'alice.doe@growthday.com',
          currency: 'USD',
          price: 49,
          product_id: '01_Mastery',
          quantity: 1,
          properties: {
            billing_interval: 'MONTH',
            business_unit: 'GD',
            campaign_id: 'monthly-trial',
            category: 'CORE_APP_SUBSCRIPTION',
            offering_stack_id: 'monthly-trial',
            period_type: 'NORMAL',
            price_in_purchased_currency: 49,
            source_price_id: 'price_1NqK73FBHm5Si8uCWdib7qiV',
            source_product_id: 'prod_OdbFXaTjkcFwLF',
            store: 'STRIPE_GROWTHDAYINC',
            transaction_id: 'in_12345',
            type: 'trial_converted'
          },
          time: TIMESTAMP.toISOString()
        }
      ]
    });
  });

  it('should handle stripe event for non_subscription_purchase', async () => {
    const stripeEvent = jsonFromFile<Stripe.EventBase>(
      'stripe-invoice-non-subscription-event.json'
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
    expect(updateCustomerAttributes).toHaveBeenCalledWith(rcCustomerAttributes);

    // Check the correct event was sent to Braze
    expect(postBrazeUserTrack).toHaveBeenCalledWith({
      attributes: [
        {
          active_entitlement_ids: ['01_MASTERY', '02_PRODUCTIVITY_MASTERCLASS'],
          ...brazeUserAttributes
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
  });

  test.each([
    {
      trialEnd: null,
      expectedEvent: 'cancellation',
      expectedMembershipStatus: 'cancelled'
    },
    {
      trialEnd: plusOneDay(TIMESTAMP),
      expectedEvent: 'trial_cancelled',
      expectedMembershipStatus: 'cancelled_trial'
    }
  ])(
    `should handle stripe event for $expectedEvent`,
    async ({ trialEnd, expectedEvent, expectedMembershipStatus }) => {
      const stripeEvent = jsonFromFile<Stripe.CustomerSubscriptionDeletedEvent>(
        'stripe-subscription-deleted-event.json'
      );
      stripeEvent.created = EVENT_CREATED;
      stripeEvent.data.object.trial_end = trialEnd;
      const sqsEvent = mockSqsEvent(stripeEvent);

      await handler(sqsEvent);

      expect(postBrazeUserTrack).toHaveBeenCalledWith({
        attributes: [
          {
            active_entitlement_ids: [
              '01_MASTERY',
              '02_PRODUCTIVITY_MASTERCLASS'
            ],
            gd_membership_status: expectedMembershipStatus,
            ...brazeUserAttributes
          }
        ],
        events: [
          {
            external_id: USER_UUID,
            name: expectedEvent,
            email: 'alice.doe@growthday.com',
            properties: {
              billing_interval: 'MONTH',
              business_unit: 'GD',
              category: 'CORE_APP_SUBSCRIPTION',
              campaign_id: 'monthly-trial',
              environment: 'PRODUCTION',
              event_timestamp_ms: TIMESTAMP.getTime(),
              offering_stack_id: 'monthly-trial',
              product_id: '01_Mastery',
              source_price_id: 'price_1NqK73FBHm5Si8uCWdib7qiV',
              source_product_id: 'prod_OdbFXaTjkcFwLF',
              store: 'STRIPE_GROWTHDAYINC',
              type: expectedEvent
            },
            time: TIMESTAMP.toISOString()
          }
        ],
        purchases: []
      });
    }
  );
});
