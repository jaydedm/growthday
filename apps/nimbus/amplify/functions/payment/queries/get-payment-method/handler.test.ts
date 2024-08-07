import { handler } from './handler';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient, mapStripePaymentMethod } from '../../../utils/stripe';
import { Context } from 'aws-lambda';
import { Schema } from '../../../../data/resource';

jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock(
  '$amplify/env/get-payment-method',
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

describe('Get Payment Method Handler', () => {
  const mockEvent: Parameters<
    Schema['getPaymentMethod']['functionHandler']
  >[0] = {
    arguments: {} as never,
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
    'custom:stripe_payment_id': 'pm_123456'
  };

  const mockPaymentMethod = {
    id: 'pm_123456',
    card: {
      brand: 'visa',
      last4: '4242',
      exp_month: 12,
      exp_year: 2025
    }
  };

  const mockMappedPaymentMethod = {
    id: 'pm_123456',
    brand: 'visa',
    last4: '4242',
    expMonth: 12,
    expYear: 2025
  };

  const mockStripe = {
    paymentMethods: {
      retrieve: jest.fn().mockResolvedValue(mockPaymentMethod)
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getUserAttributes as jest.Mock).mockResolvedValue(mockUserAttributes);
    (stripeClient as jest.Mock).mockResolvedValue(mockStripe);
    (mapStripePaymentMethod as jest.Mock).mockReturnValue(
      mockMappedPaymentMethod
    );
  });

  it('should retrieve payment method successfully', async () => {
    const result = await handler(mockEvent, mockContext, mockCallback);

    expect(getUserAttributes).toHaveBeenCalledWith({
      username: 'testuser'
    });
    expect(mockStripe.paymentMethods.retrieve).toHaveBeenCalledWith(
      'pm_123456'
    );
    expect(mapStripePaymentMethod).toHaveBeenCalledWith(mockPaymentMethod);
    expect(result).toEqual(mockMappedPaymentMethod);
  });

  it('should throw an error if Stripe customer ID is missing', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({
      email: 'test@example.com',
      'custom:stripe_payment_id': 'pm_123456'
    });

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'STRIPE_INFO_NOT_FOUND'
    );
  });

  it('should throw an error if payment method ID is missing', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({
      email: 'test@example.com',
      'custom:stripe_customer_id': 'cus_existing123'
    });

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'STRIPE_INFO_NOT_FOUND'
    );
  });

  it('should handle Stripe API errors', async () => {
    mockStripe.paymentMethods.retrieve.mockRejectedValue(
      new Error('Stripe API Error')
    );

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'Stripe API Error'
    );
  });

  it('should handle Cognito API errors', async () => {
    (getUserAttributes as jest.Mock).mockRejectedValue(
      new Error('Cognito API Error')
    );

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'Cognito API Error'
    );
  });
});
