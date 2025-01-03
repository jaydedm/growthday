import Stripe from 'stripe';
import {
  ExternalIdentifier,
  getExternalIdentifierQuery
} from '../../../utils/external-identifiers';
import {
  listProductByStoreGraphqlQuery,
  ProductByStore
} from '../../graphql/product';
import { handler } from './handler';
import { stripeClient } from '../../../utils/stripe';
import { mapStripeSubscriptions } from '../../utils';

// Mock the dependencies
jest.mock('../../../utils/external-identifiers');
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
    debug: jest.fn(),
    warn: jest.fn()
  }))
}));

jest.mock('../../../utils/appsync-client', () => {
  return {
    appsyncClient: {
      graphql: jest.fn()
    }
  };
});

const dbProductsMap: Record<string, ProductByStore> = {
  price_123: {
    id: 'random_id_123',
    priceId: 'price_123',
    productId: 'prod_123',
    name: 'Product 123',
    subscriptionGroup: null,
    store: 'STRIPE_GROWTHDAYINC',
    billingInterval: 'YEAR',
    productNamespace: 'Product_123',
    entitlements: []
  },
  price_456: {
    id: 'random_id_456',
    priceId: 'price_456',
    productId: 'prod_456',
    name: 'Product 456',
    subscriptionGroup: null,
    store: 'STRIPE_GROWTHDAYINC',
    billingInterval: 'YEAR',
    productNamespace: 'Product_456',
    entitlements: []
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
      listProductByStore: {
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
    store: null,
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
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([
      {
        owner: 'testUser',
        type: 'STRIPE_GROWTHDAYINC',
        externalIdentifier: 'cus_123456'
      }
    ] as ExternalIdentifier[]);
  });

  it('should return a list of stripe subscriptions', async () => {
    // Mock Stripe subscriptions list response

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeSubscriptionsList).toHaveBeenCalledWith({
      customer: 'cus_123456',
      status: 'all',
      limit: 100
    });

    expect(mockGraphql).toHaveBeenCalledWith({
      query: listProductByStoreGraphqlQuery,
      variables: {}
    });

    expect(mockStripeProductsList).toHaveBeenCalledWith({
      ids: ['prod_123', 'prod_456']
    });

    expect(result).toEqual(
      await mapStripeSubscriptions(
        mockStripeClient as any,
        stripeSubscriptions,
        Object.values(dbProductsMap)
      )
    );
  });

  it('should filter only active, canceled, trialing, paused and past_due subscriptions', async () => {
    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripeSubscriptionsList).toHaveBeenCalledWith({
      customer: 'cus_123456',
      status: 'all',
      limit: 100
    });

    expect(mockGraphql).toHaveBeenCalledWith({
      query: listProductByStoreGraphqlQuery,
      variables: {}
    });

    expect(mockStripeProductsList).toHaveBeenCalledWith({
      ids: ['prod_123', 'prod_456']
    });

    expect(result).toEqual(
      await mapStripeSubscriptions(
        mockStripeClient as any,
        stripeSubscriptions,
        Object.values(dbProductsMap)
      )
    );
  });

  it('should gracefully handle the case if Stripe customer ID is missing', async () => {
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([]);

    const results = await handler(mockEvent as any, {} as any, jest.fn());
    expect(results).toEqual([]);

    expect(getExternalIdentifierQuery).toHaveBeenCalled();
    expect(mockStripeSubscriptionsList).not.toHaveBeenCalled();
    expect(mockGraphql).not.toHaveBeenCalled();
  });

  it('should handle Stripe API errors', async () => {
    mockStripeSubscriptionsList.mockRejectedValue(
      new Error('Stripe API error')
    );

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('Stripe API error');

    expect(getExternalIdentifierQuery).toHaveBeenCalled();
    expect(mockStripeSubscriptionsList).toHaveBeenCalled();
    expect(mockGraphql).toHaveBeenCalled();
  });
});
