import { handler } from './handler';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import { appsyncClient } from '../../../utils/appsync-client';
import { grantEntitlement } from '../../../utils/revenue-cat';
import { Context } from 'aws-lambda';
import { Schema } from '../../../../data/resource';

jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock('../../../utils/appsync-client');
jest.mock('../../../utils/revenue-cat');
jest.mock(
  '$amplify/env/update-subscription',
  () => ({
    env: {
      LOG_LEVEL: 'INFO'
    }
  }),
  { virtual: true }
);

jest.mock('@aws-lambda-powertools/logger', () => ({
  Logger: jest.fn().mockImplementation(() => ({
    info: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  }))
}));

describe('Update Subscription Handler', () => {
  const mockEvent: Parameters<
    Schema['updateSubscription']['functionHandler']
  >[0] = {
    arguments: {
      priceId: 'price_123',
      offeringId: 'offering_123',
      paymentIntentId: undefined,
      intentType: undefined
    },
    identity: { username: 'testuser', sub: 'testuser' } as any,
    source: null,
    request: { headers: {}, domainName: null },
    prev: null,
    info: {
      selectionSetList: [],
      selectionSetGraphQL: '',
      parentTypeName: '',
      fieldName: '',
      variables: {}
    },
    stash: {}
  };

  const mockContext = {} as Context;
  const mockCallback = jest.fn();

  const mockUserAttributes = {
    'custom:uuid': 'user_123',
    'custom:stripe_customer_id': 'cus_existing123',
    'custom:stripe_payment_id': 'pm_existing123',
    email: 'test@example.com'
  };

  const mockOffering = {
    overrides: {
      skipCreditCard: false,
      trialDuration: 7,
      trialFrequency: 'DAY'
    },
    products: {
      items: [
        {
          product: {
            priceId: 'price_123',
            entitlements: [
              {
                identifier: 'entitlement_123'
              }
            ]
          }
        }
      ]
    }
  };

  const mockStripe = {
    paymentIntents: {
      retrieve: jest.fn().mockResolvedValue({ status: 'succeeded' })
    },
    setupIntents: {
      retrieve: jest.fn().mockResolvedValue({ status: 'succeeded' })
    },
    subscriptions: {
      create: jest.fn().mockResolvedValue({
        status: 'active',
        id: 'sub_123',
        items: {
          data: []
        }
      }),
      list: jest.fn().mockResolvedValue({
        data: []
      })
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getUserAttributes as jest.Mock).mockResolvedValue(mockUserAttributes);
    (stripeClient as jest.Mock).mockResolvedValue(mockStripe);
    (appsyncClient.graphql as jest.Mock).mockResolvedValue({
      data: { getOffering: mockOffering }
    });
  });

  it('should create subscription successfully', async () => {
    const result = await handler(mockEvent, mockContext, mockCallback);

    expect(result).toEqual({ success: true });
    expect(mockStripe.subscriptions.create).toHaveBeenCalledWith({
      automatic_tax: { enabled: true },
      customer: 'cus_existing123',
      items: [{ price: 'price_123' }],
      payment_behavior: 'allow_incomplete',
      expand: ['latest_invoice.payment_intent', 'pending_setup_intent'],
      trial_period_days: 7,
      default_payment_method: 'pm_existing123',
      metadata: {
        user_uuid: 'user_123',
        offering_id: 'offering_123'
      }
    });
  });

  it('should handle skip credit card case', async () => {
    const mockOfferingWithSkip = {
      ...mockOffering,
      overrides: { ...mockOffering.overrides, skipCreditCard: true }
    };
    (appsyncClient.graphql as jest.Mock).mockResolvedValue({
      data: { getOffering: mockOfferingWithSkip }
    });

    const result = await handler(mockEvent, mockContext, mockCallback);

    expect(result).toEqual({ success: true });
    expect(grantEntitlement).toHaveBeenCalledWith(
      'user_123',
      'entitlement_123',
      expect.any(Number)
    );
    expect(mockStripe.subscriptions.create).not.toHaveBeenCalled();
  });

  it('should throw error if user UUID not found', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({});

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'UUID_NOT_FOUND'
    );
  });
});
