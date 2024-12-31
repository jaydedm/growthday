import {
  ExternalIdentifier,
  getExternalIdentifierQuery
} from '../../../utils/external-identifiers';
import { handler } from './handler';
import { stripeClient, mapStripePaymentMethod } from '../../../utils/stripe';
import { Context } from 'aws-lambda';
import { Schema } from '../../../../data/resource';

jest.mock('../../../utils/external-identifiers');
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

  const mockPaymentMethod = {
    id: 'pm_123456'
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
    },
    customers: {
      retrieve: jest.fn().mockResolvedValue({
        id: 'cus_123456',
        invoice_settings: {
          default_payment_method: {
            id: 'pm_123456'
          }
        }
      })
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (stripeClient as jest.Mock).mockResolvedValue(mockStripe);
    (mapStripePaymentMethod as jest.Mock).mockReturnValue(
      mockMappedPaymentMethod
    );
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([
      {
        owner: 'testuser',
        type: 'STRIPE_GROWTHDAYINC',
        externalIdentifier: 'cus_123456'
      }
    ] as ExternalIdentifier[]);
  });

  it('should retrieve payment method successfully', async () => {
    const result = await handler(mockEvent, mockContext, mockCallback);
    expect(mockStripe.customers.retrieve).toHaveBeenCalledWith('cus_123456', {
      expand: ['invoice_settings.default_payment_method']
    });
    expect(mapStripePaymentMethod).toHaveBeenCalledWith(mockPaymentMethod);
    expect(result).toEqual(mockMappedPaymentMethod);
  });

  it('should throw an error if Stripe customer ID is missing', async () => {
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([]);
    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'STRIPE_INFO_NOT_FOUND'
    );
  });

  it('should handle Stripe API errors', async () => {
    mockStripe.customers.retrieve.mockRejectedValue(
      new Error('Stripe API Error')
    );

    await expect(handler(mockEvent, mockContext, mockCallback)).rejects.toThrow(
      'Stripe API Error'
    );
  });
});
