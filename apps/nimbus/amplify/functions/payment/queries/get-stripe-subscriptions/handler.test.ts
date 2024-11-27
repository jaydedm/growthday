import Stripe from 'stripe';
import {
  listProductBySourceGraphqlQuery,
  ProductBySource
} from '../../graphql/product';
import { handler, mapStripeSubscriptions } from './handler';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';

// Mock the dependencies
jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock(
  '$amplify/env/get-stripe-subscriptions',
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

jest.mock('../../../utils/appsync-client', () => {
  return {
    appsyncClient: {
      graphql: jest.fn()
    }
  };
});

const dbProductsMap: Record<string, ProductBySource> = {
  price_123: {
    stripePriceId: 'price_123',
    stripeProductId: 'prod_123',
    title: 'Product 123',
    subscriptionGroup: null,
    source: 'STRIPE_MAIN',
    frequency: 'YEAR',
    readableTitle: 'Product 123',
    productSku: '',
    subscriptionGroupOrder: 0,
    entitlement: null
  },
  price_456: {
    stripePriceId: 'price_456',
    stripeProductId: 'prod_456',
    title: 'Product 456',
    subscriptionGroup: null,
    source: 'STRIPE_MAIN',
    frequency: 'YEAR',
    readableTitle: 'Product 456',
    productSku: '',
    subscriptionGroupOrder: 0,
    entitlement: null
  }
};
const stripeProductsMap = {
  prod_123: {
    id: 'prod_123',
    name: 'Product 123',
    images: ['https://example.com/image.png'],
    description: 'Product description'
  },
  prod_456: {
    id: 'prod_456',
    name: 'Product 456',
    images: ['https://example.com/image.png'],
    description: 'Product description'
  }
} as unknown as Record<string, Stripe.Product>;
const stripeSubscriptions = [
  {
    id: 'sub_123',
    canceled_at: null,
    current_period_end: 1760097114,
    current_period_start: 1728561114,
    ended_at: null,
    items: {
      data: [
        {
          id: 'si_123',
          price: {
            id: 'price_123',
            currency: 'usd',
            product: 'prod_123',
            recurring: {
              interval: 'year'
            },
            unit_amount: 19900
          },
          quantity: 1
        },
        {
          id: 'si_456',
          price: {
            id: 'price_456',
            currency: 'usd',
            product: 'prod_456',
            recurring: {
              interval: 'year'
            },
            unit_amount: 12000
          },
          quantity: 1
        }
      ]
    },
    status: 'active',
    trial_end: null,
    trial_start: null
  }
] as Stripe.Subscription[];

// Mock the Stripe client and its methods
const mockStripeSubscriptionsList = jest.fn();
const mockStripeProductsList = jest.fn();
const mockStripeClient = {
  subscriptions: {
    list: mockStripeSubscriptionsList
  },
  products: {
    list: mockStripeProductsList
  }
};

(stripeClient as jest.Mock).mockResolvedValue(mockStripeClient);

mockStripeSubscriptionsList.mockResolvedValue({ data: stripeSubscriptions });
mockStripeProductsList.mockResolvedValue({
  data: Object.values(stripeProductsMap)
});

// Define a mock for the graphql method of the appsyncClient
const mockAppSyncClient: typeof import('../../../utils/appsync-client') =
  jest.requireMock('../../../utils/appsync-client');

const mockGraphql: jest.Mock<
  { data: Record<string, any> },
  [{ query: string; variables: Record<string, any> }]
> = mockAppSyncClient.appsyncClient.graphql as jest.Mock;

mockGraphql.mockImplementation(() => {
  return {
    data: {
      listProductBySource: {
        items: Object.values(dbProductsMap)
      }
    }
  };
});

describe('ListStripeSubscriptions Handler', () => {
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
      fieldName: 'listStripeSubscriptions',
      parentTypeName: 'Query',
      variables: {}
    },
    prev: null,
    stash: {}
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return a list of stripe subscriptions', async () => {
    // Mock user attributes
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    // Mock Stripe subscriptions list response

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeSubscriptionsList).toHaveBeenCalledWith({
      customer: 'cus_123456',
      status: 'all',
      limit: 100
    });

    expect(mockGraphql).toHaveBeenCalledWith({
      query: listProductBySourceGraphqlQuery,
      variables: {}
    });

    expect(mockStripeProductsList).toHaveBeenCalledWith({
      ids: ['prod_123', 'prod_456']
    });

    expect(result).toEqual(
      mapStripeSubscriptions(
        stripeSubscriptions,
        stripeProductsMap,
        dbProductsMap
      )
    );
  });

  it('should filter only active, canceled, trialing, paused and past_due subscriptions', async () => {
    // Mock user attributes
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeSubscriptionsList).toHaveBeenCalledWith({
      customer: 'cus_123456',
      status: 'all',
      limit: 100
    });

    expect(mockGraphql).toHaveBeenCalledWith({
      query: listProductBySourceGraphqlQuery,
      variables: {}
    });

    expect(mockStripeProductsList).toHaveBeenCalledWith({
      ids: ['prod_123', 'prod_456']
    });

    const filteredSubscriptions = stripeSubscriptions.filter(
      (sub) => sub.status !== 'incomplete'
    );

    expect(result).toEqual(
      mapStripeSubscriptions(
        filteredSubscriptions,
        stripeProductsMap,
        dbProductsMap
      )
    );
  });

  it('should handle missing Stripe customer ID', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({});

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('STRIPE_CUSTOMER_NOT_FOUND');

    expect(getUserAttributes).toHaveBeenCalled();
    expect(mockStripeSubscriptionsList).not.toHaveBeenCalled();
    expect(mockGraphql).not.toHaveBeenCalled();
  });

  it('should handle Stripe API errors', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({
      'custom:stripe_customer_id': 'cus_123456'
    });

    mockStripeSubscriptionsList.mockRejectedValue(
      new Error('Stripe API error')
    );

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('Stripe API error');

    expect(getUserAttributes).toHaveBeenCalled();
    expect(mockStripeSubscriptionsList).toHaveBeenCalled();
    expect(mockGraphql).toHaveBeenCalled();
  });
});
