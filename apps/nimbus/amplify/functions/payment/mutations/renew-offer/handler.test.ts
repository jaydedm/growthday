import { handler } from './handler';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';
import {
  getCustomerInfo,
  updateRevenueCatReceipt
} from '../../../utils/revenue-cat';

jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock('../../../utils/validations');
jest.mock('../../../utils/revenue-cat');
jest.mock(
  '$amplify/env/renew-offer',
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

describe('Renew Offer Handler', () => {
  const mockEvent = {
    arguments: {
      offerId: 'offer_1',
      stripeIntentId: '',
      stripeIntentType: '',
      stripeSubscriptionId: ''
    },
    identity: { username: 'testuser', sub: 'testuser' } as any,
    source: null,
    request: {
      headers: {},
      domainName: null
    },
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

  const mockUserAttributes = {
    'custom:stripe_customer_id': 'cus_test123',
    'custom:stripe_payment_id': 'pm_test123',
    'custom:uuid': 'uuid_test123'
  };

  const mockStripeClient = {
    subscriptions: {
      create: jest.fn(),
      retrieve: jest.fn()
    },
    paymentIntents: {
      retrieve: jest.fn()
    },
    setupIntents: {
      retrieve: jest.fn()
    },
    prices: {
      retrieve: jest.fn()
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getUserAttributes as jest.Mock).mockResolvedValue(mockUserAttributes);
    (stripeClient as jest.Mock).mockResolvedValue(mockStripeClient);
    (getCustomerInfo as jest.Mock).mockResolvedValue({
      subscriber: {
        entitlements: {
          offer_1: {
            expires_date: Date.now() + 86400000, // 1 day in the future
            product_identifier: 'offer_1'
          }
        }
      }
    });
  });

  it('should successfully renew an offer', async () => {
    mockStripeClient.subscriptions.create.mockResolvedValue({
      id: 'sub_test123',
      status: 'active'
    });

    mockStripeClient.prices.retrieve.mockResolvedValue({
      product: 'offer_1'
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(getUserAttributes).toHaveBeenCalledWith(expect.any(Object));
    expect(getCustomerInfo).toHaveBeenCalledWith('uuid_test123');
    expect(mockStripeClient.subscriptions.create).toHaveBeenCalled();
    expect(updateRevenueCatReceipt).toHaveBeenCalledWith(
      'uuid_test123',
      'sub_test123'
    );

    expect(result).toEqual({
      success: true,
      message: 'RENEWAL_PROCESSED_SUCCESSFULLY'
    });
  });

  it('should handle additional action required for payment intent', async () => {
    mockStripeClient.subscriptions.create.mockResolvedValue({
      id: 'sub_test123',
      status: 'incomplete',
      latest_invoice: {
        payment_intent: {
          id: 'pi_test123',
          client_secret: 'secret_test123',
          status: 'requires_action'
        }
      }
    });

    mockStripeClient.prices.retrieve.mockResolvedValue({
      product: 'offer_1'
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(result).toEqual({
      success: false,
      message: 'ADDITIONAL_ACTION_REQUIRED',
      requiresAction: true,
      paymentIntent: {
        id: 'pi_test123',
        clientSecret: 'secret_test123',
        type: 'payment_intent',
        subscriptionId: 'sub_test123'
      }
    });
  });

  it('should handle verification of payment intent', async () => {
    mockEvent.arguments.stripeIntentId = 'pi_test123';
    mockEvent.arguments.stripeIntentType = 'payment_intent';
    mockEvent.arguments.stripeSubscriptionId = 'sub_test123';

    mockStripeClient.paymentIntents.retrieve.mockResolvedValue({
      status: 'succeeded'
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeClient.paymentIntents.retrieve).toHaveBeenCalledWith(
      'pi_test123'
    );
    expect(updateRevenueCatReceipt).toHaveBeenCalledWith(
      'uuid_test123',
      'sub_test123'
    );

    expect(result).toEqual({
      success: true,
      message: 'RENEWAL_PROCESSED_SUCCESSFULLY'
    });
  });

  it('should handle verification failures of payment intents', async () => {
    mockEvent.arguments.stripeIntentId = 'pi_test123';
    mockEvent.arguments.stripeIntentType = 'payment_intent';
    mockEvent.arguments.stripeSubscriptionId = 'sub_test123';

    mockStripeClient.paymentIntents.retrieve.mockResolvedValue({
      status: 'requires_payment_method'
    });

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('PAYMENT_VERIFICATION_FAILED');
  });

  it('should handle setup intent verification', async () => {
    mockEvent.arguments.stripeIntentId = 'seti_test123';
    mockEvent.arguments.stripeIntentType = 'setup_intent';
    mockEvent.arguments.stripeSubscriptionId = 'sub_test123';

    mockStripeClient.setupIntents.retrieve.mockResolvedValue({
      status: 'succeeded'
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeClient.setupIntents.retrieve).toHaveBeenCalledWith(
      'seti_test123'
    );
    expect(updateRevenueCatReceipt).toHaveBeenCalledWith(
      'uuid_test123',
      'sub_test123'
    );

    expect(result).toEqual({
      success: true,
      message: 'RENEWAL_PROCESSED_SUCCESSFULLY'
    });
  });

  it('should handle setup intent verification failure', async () => {
    mockEvent.arguments.stripeIntentId = 'seti_test123';
    mockEvent.arguments.stripeIntentType = 'setup_intent';
    mockEvent.arguments.stripeSubscriptionId = 'sub_test123';

    mockStripeClient.setupIntents.retrieve.mockResolvedValue({
      status: 'requires_payment_method'
    });

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('SETUP_VERIFICATION_FAILED');
  });
});
