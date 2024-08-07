import { handler } from './handler';
import {
  getUserAttributes,
  updateUserAttributes
} from '../../../utils/cognito';
import { stripeClient, mapStripePaymentMethod } from '../../../utils/stripe';
import { Context } from 'aws-lambda';
import { Schema } from '../../../../data/resource';

jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock(
  '$amplify/env/update-payment-method',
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

describe('Update Payment Method Handler', () => {
  const mockEvent: Parameters<
    Schema['updatePaymentMethod']['functionHandler']
  >[0] = {
    arguments: { paymentMethodId: 'pm_new123456' },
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

  const mockContext = {} as Context;
  const mockCallback = jest.fn();

  const mockUserAttributes = {
    email: 'test@example.com',
    'custom:stripe_customer_id': 'cus_existing123',
    'custom:stripe_payment_id': 'pm_old123456'
  };

  const mockNewPaymentMethod = {
    id: 'pm_new123456',
    card: {
      brand: 'visa',
      last4: '4242',
      exp_month: 12,
      exp_year: 2025
    }
  };

  const mockMappedPaymentMethod = {
    id: 'pm_new123456',
    brand: 'visa',
    last4: '4242',
    expMonth: 12,
    expYear: 2025
  };

  const mockStripe = {
    paymentMethods: {
      attach: jest.fn().mockResolvedValue({}),
      retrieve: jest.fn().mockResolvedValue(mockNewPaymentMethod)
    },
    customers: {
      update: jest.fn().mockResolvedValue({})
    },
    subscriptions: {
      list: jest
        .fn()
        .mockResolvedValue({ data: [{ id: 'sub_123' }, { id: 'sub_456' }] }),
      update: jest.fn().mockResolvedValue({})
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getUserAttributes as jest.Mock).mockResolvedValue(mockUserAttributes);
    (updateUserAttributes as jest.Mock).mockResolvedValue({});
    (stripeClient as jest.Mock).mockResolvedValue(mockStripe);
    (mapStripePaymentMethod as jest.Mock).mockReturnValue(
      mockMappedPaymentMethod
    );
  });

  it('should update payment method successfully', async () => {
    const result = await handler(mockEvent, mockContext, mockCallback);

    expect(mockStripe.paymentMethods.attach).toHaveBeenCalledWith(
      'pm_new123456',
      {
        customer: 'cus_existing123'
      }
    );
    expect(mockStripe.customers.update).toHaveBeenCalledWith(
      'cus_existing123',
      {
        invoice_settings: { default_payment_method: 'pm_new123456' }
      }
    );
    expect(mockStripe.subscriptions.update).toHaveBeenCalledTimes(2);
    expect(mockStripe.subscriptions.update).toHaveBeenCalledWith('sub_123', {
      default_payment_method: 'pm_new123456'
    });
    expect(mockStripe.subscriptions.update).toHaveBeenCalledWith('sub_456', {
      default_payment_method: 'pm_new123456'
    });
    expect(updateUserAttributes).toHaveBeenCalledWith(expect.anything(), {
      'custom:stripe_payment_id': 'pm_new123456'
    });
    expect(mapStripePaymentMethod).toHaveBeenCalledWith(mockNewPaymentMethod);
    expect(result).toEqual(mockMappedPaymentMethod);
  });

  it('should throw an error if Stripe customer ID is not found', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({
      email: 'test@example.com'
    });

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'STRIPE_CUSTOMER_NOT_FOUND'
    );
  });

  it('should handle Stripe API errors', async () => {
    mockStripe.paymentMethods.attach.mockRejectedValue(
      new Error('Stripe API Error')
    );

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'Stripe API Error'
    );
  });
});
