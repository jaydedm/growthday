import {
  ExternalIdentifier,
  getExternalIdentifierQuery
} from '../../../utils/external-identifiers';
import { handler } from './handler';
import { getUserAttributes } from '../../../utils/cognito';
import { stripeClient } from '../../../utils/stripe';

jest.mock('../../../utils/external-identifiers');
jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock('../../../utils/validations');
jest.mock('../../../utils/revenue-cat');
jest.mock(
  '$amplify/env/purchase-offer',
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

describe('Purchase Offer Handler', () => {
  const mockEvent = {
    arguments: {
      offerIds: ['offer_1', 'offer_2'],
      offerTypes: ['ONE_TIME', 'RECURRING'],
      stripeIntentIds: [],
      stripeIntentTypes: [],
      stripeIntentClientSecrets: [],
      paymentMethodId: 'pm_123456'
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
    'custom:uuid': 'uuid_test123'
  };

  const mockStripeClient = {
    customers: {
      retrieve: jest.fn().mockResolvedValue({
        id: 'cus_123456',
        invoice_settings: {
          default_payment_method: {
            id: 'pm_123456'
          }
        }
      })
    },
    invoices: {
      create: jest.fn(),
      retrieve: jest.fn(),
      pay: jest.fn(),
      list: jest.fn().mockResolvedValue({
        data: []
      })
    },
    invoiceItems: {
      create: jest.fn()
    },
    paymentIntents: {
      retrieve: jest.fn()
    },
    setupIntents: {
      retrieve: jest.fn()
    },
    subscriptions: {
      create: jest.fn(),
      list: jest.fn().mockResolvedValue({
        data: []
      })
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getUserAttributes as jest.Mock).mockResolvedValue(mockUserAttributes);
    (stripeClient as jest.Mock).mockResolvedValue(mockStripeClient);
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([
      {
        owner: 'testuser',
        type: 'STRIPE_GROWTHDAYINC',
        externalIdentifier: 'cus_123456'
      }
    ] as ExternalIdentifier[]);
  });

  it('should process one-time and recurring offers', async () => {
    mockStripeClient.invoices.create.mockResolvedValue({
      id: 'inv_test123',
      status: 'open'
    });
    mockStripeClient.invoiceItems.create.mockResolvedValue({});
    mockStripeClient.invoices.pay.mockResolvedValue({ status: 'paid' });
    mockStripeClient.subscriptions.create.mockResolvedValue({
      id: 'sub_test123',
      status: 'active',
      items: { data: [] },
      latest_invoice: {
        payment_intent: { id: 'pi_test123', client_secret: 'secret_test123' }
      }
    });

    const result = await handler(mockEvent, {} as any, jest.fn());

    expect(getUserAttributes).toHaveBeenCalledWith(expect.any(Object));
    expect(mockStripeClient.subscriptions.list).toHaveBeenCalled();
    expect(mockStripeClient.invoices.list).toHaveBeenCalled();
    expect(mockStripeClient.invoices.create).toHaveBeenCalled();
    expect(mockStripeClient.invoiceItems.create).toHaveBeenCalled();
    expect(mockStripeClient.invoices.pay).toHaveBeenCalled();
    expect(mockStripeClient.subscriptions.create).toHaveBeenCalled();

    expect(result).toEqual({
      success: true
    });
  });

  it('should handle verification of payment intents', async () => {
    mockEvent.arguments.stripeIntentIds = ['pi_test123'] as never[];
    mockEvent.arguments.stripeIntentTypes = ['payment_intent'] as never[];
    mockEvent.arguments.stripeIntentClientSecrets = [
      'secret_test123'
    ] as never[];

    mockStripeClient.paymentIntents.retrieve.mockResolvedValue({
      status: 'succeeded'
    });

    const result = await handler(mockEvent, {} as any, jest.fn());

    expect(mockStripeClient.paymentIntents.retrieve).toHaveBeenCalledWith(
      'pi_test123'
    );

    expect(result).toEqual({
      success: true
    });
  });

  it('should handle verification failures of payment intents', async () => {
    mockEvent.arguments.stripeIntentIds = ['pi_test123'] as never[];
    mockEvent.arguments.stripeIntentTypes = ['payment_intent'] as never[];
    mockEvent.arguments.stripeIntentClientSecrets = [
      'secret_test123'
    ] as never[];

    mockStripeClient.paymentIntents.retrieve.mockResolvedValue({
      status: 'requires_payment_method'
    });

    expect(await handler(mockEvent, {} as any, jest.fn())).toEqual({
      paymentIntents: [
        {
          clientSecret: 'secret_test123',
          id: 'pi_test123',
          type: 'payment_intent'
        }
      ],
      success: false
    });
  });
});
