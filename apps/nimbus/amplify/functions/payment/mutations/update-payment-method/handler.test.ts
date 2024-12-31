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
    arguments: { paymentMethodId: 'pm_new123456', email: 'test@email.com' },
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

  const mockOldPaymentMethod = {
    id: 'pm_123456',
    card: {
      brand: 'visa',
      last4: '4242',
      exp_month: 12,
      exp_year: 2025
    }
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
      attach: jest.fn().mockResolvedValue({
        id: 'cus_123456',
        invoice_settings: {
          default_payment_method: mockNewPaymentMethod
        }
      })
    },
    customers: {
      update: jest.fn().mockResolvedValue({
        id: 'cus_123456',
        invoice_settings: {
          default_payment_method: mockNewPaymentMethod
        }
      }),
      retrieve: jest.fn().mockResolvedValue({
        id: 'cus_123456',
        invoice_settings: {
          default_payment_method: mockOldPaymentMethod
        }
      })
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
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([
      {
        owner: 'testuser',
        type: 'STRIPE_GROWTHDAYINC',
        externalIdentifier: 'cus_123456'
      }
    ] as ExternalIdentifier[]);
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
        customer: 'cus_123456'
      }
    );
    expect(mockStripe.customers.update).toHaveBeenCalledWith('cus_123456', {
      invoice_settings: { default_payment_method: 'pm_new123456' },
      expand: ['tax', 'invoice_settings.default_payment_method']
    });
    expect(mockStripe.subscriptions.update).toHaveBeenCalledTimes(2);
    expect(mockStripe.subscriptions.update).toHaveBeenCalledWith('sub_123', {
      default_payment_method: 'pm_new123456'
    });
    expect(mockStripe.subscriptions.update).toHaveBeenCalledWith('sub_456', {
      default_payment_method: 'pm_new123456'
    });
    expect(mapStripePaymentMethod).toHaveBeenCalledWith(mockNewPaymentMethod);
    expect(result).toEqual(mockMappedPaymentMethod);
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
