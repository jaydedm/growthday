import { handler } from './handler';
import type { AppSyncResolverEvent } from 'aws-lambda';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';

// Mock the dependencies
jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock(
  '$amplify/env/get-stripe-transactions',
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

// Mock the Stripe client and its methods
const mockStripeInvoicesList = jest.fn();
const mockStripeClient = {
  invoices: {
    list: mockStripeInvoicesList
  }
};

(stripeClient as jest.Mock).mockResolvedValue(mockStripeClient);

describe('ListStripeTransactions Handler', () => {
  const mockEvent = {
    arguments: {},
    identity: {
      username: 'testUser',
      sub: 'sub_1232143214'
    },
    source: null,
    request: {
      headers: { 'x-api-key': 'da1-test123456' }
    },
    info: {
      fieldName: 'listStripeTransactions',
      parentTypeName: 'Query',
      variables: {}
    },
    prev: null,
    stash: {}
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return a list of stripe transactions', async () => {
    // Mock user attributes
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    // Mock Stripe invoices list response
    mockStripeInvoicesList.mockResolvedValue({
      data: [
        {
          id: 'inv_123',
          amount_paid: 1000,
          currency: 'usd',
          status: 'paid',
          created: 1625097600,
          description: 'Invoice for June',
          lines: {
            data: [
              {
                description: 'Monthly subscription',
                period: {
                  start: 1625097600,
                  end: 1627776000
                },
                price: {
                  id: 'price_123'
                },
                amount: 1000,
                tax_amounts: [{ amount: 100 }],
                quantity: 1
              }
            ]
          }
        }
      ]
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeInvoicesList).toHaveBeenCalledWith({
      customer: 'cus_123456',
      status: 'paid',
      limit: 10,
      starting_after: ''
    });

    expect(result).toEqual({
      nextToken: '',
      items: [
        {
          id: 'inv_123',
          amount: 1000,
          currency: 'usd',
          status: 'paid',
          date: '2021-07-01T00:00:00.000Z',
          description: 'Invoice for June',
          lineItems: [
            {
              title: 'Monthly subscription',
              description: 'Monthly subscription',
              periodStart: '2021-07-01T00:00:00.000Z',
              periodEnd: '2021-08-01T00:00:00.000Z',
              priceId: 'price_123',
              amount: 1000,
              tax: 100,
              quantity: 1
            }
          ],
          tax: 0
        }
      ]
    });
  });

  it('should handle input arguements', async () => {
    // Mock user attributes
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    // Mock Stripe invoices list response
    mockStripeInvoicesList.mockResolvedValue({
      has_more: true,
      data: [
        {
          id: 'inv_123',
          amount_paid: 1000,
          currency: 'usd',
          status: 'paid',
          created: 1625097600,
          description: 'Invoice for June',
          lines: {
            data: [
              {
                description: 'Monthly subscription',
                period: {
                  start: 1625097600,
                  end: 1627776000
                },
                price: {
                  id: 'price_123'
                },
                amount: 1000,
                tax_amounts: [{ amount: 100 }],
                quantity: 1
              }
            ]
          }
        }
      ]
    });

    const mockEventWithArgs = {
      ...mockEvent,
      arguments: {
        limit: 100,
        nextToken: 'testing'
      }
    };

    const result = await handler(
      mockEventWithArgs as any,
      {} as any,
      jest.fn()
    );

    expect(mockStripeInvoicesList).toHaveBeenCalledWith({
      customer: 'cus_123456',
      status: 'paid',
      limit: 100,
      starting_after: 'testing'
    });

    expect(result).toEqual({
      nextToken: 'inv_123',
      items: [
        {
          id: 'inv_123',
          amount: 1000,
          currency: 'usd',
          status: 'paid',
          date: '2021-07-01T00:00:00.000Z',
          description: 'Invoice for June',
          lineItems: [
            {
              title: 'Monthly subscription',
              description: 'Monthly subscription',
              periodStart: '2021-07-01T00:00:00.000Z',
              periodEnd: '2021-08-01T00:00:00.000Z',
              priceId: 'price_123',
              amount: 1000,
              tax: 100,
              quantity: 1
            }
          ],
          tax: 0
        }
      ]
    });
  });

  it('should handle missing Stripe customer ID', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({});

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('STRIPE_CUSTOMER_NOT_FOUND');

    expect(getUserAttributes).toHaveBeenCalled();
    expect(mockStripeInvoicesList).not.toHaveBeenCalled();
  });

  it('should handle Stripe API errors', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    mockStripeInvoicesList.mockRejectedValue(new Error('Stripe API error'));

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('Stripe API error');

    expect(getUserAttributes).toHaveBeenCalled();
    expect(mockStripeInvoicesList).toHaveBeenCalled();
  });

  it('should handle invoices with missing fields', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    mockStripeInvoicesList.mockResolvedValue({
      data: [
        {
          id: 'inv_456',
          amount_paid: 500,
          currency: 'eur',
          status: 'paid',
          tax: 0,
          created: 1625184000,
          lines: {
            data: [
              {
                amount: 500,
                quantity: 1
              }
            ]
          }
        }
      ]
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(result).toEqual({
      nextToken: '',
      items: [
        {
          id: 'inv_456',
          amount: 500,
          currency: 'eur',
          status: 'paid',
          date: '2021-07-02T00:00:00.000Z',
          description: 'No description',
          lineItems: [
            {
              title: 'No title',
              description: 'No description',
              periodStart: null,
              periodEnd: null,
              priceId: null,
              amount: 500,
              tax: 0,
              quantity: 1
            }
          ],
          tax: 0
        }
      ]
    });
  });
});
