import { handler } from './handler';
import {
  ExternalIdentifier,
  getExternalIdentifierQuery
} from '../../../utils/external-identifiers';
import { stripeClient } from '../../../utils/stripe';
import { assertAuthValidation } from '../../../utils/validations';

jest.mock('../../../utils/external-identifiers');
jest.mock('../../../utils/cognito');
jest.mock('../../../utils/stripe');
jest.mock('../../../utils/validations');
jest.mock(
  '$amplify/env/cancel-subscription',
  () => ({
    env: {
      LOG_LEVEL: 'INFO'
    }
  }),
  { virtual: true }
);
jest.mock('../../../../utils/get-env-var-by-suffix', () => ({
  getEnvVarBySuffix: jest.fn().mockReturnValue('mock-user-pool-id')
}));

jest.mock('@aws-lambda-powertools/logger', () => ({
  Logger: jest.fn().mockImplementation(() => ({
    info: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  }))
}));

describe('cancelSubscription handler', () => {
  const mockEvent = {
    identity: { username: 'testuser' },
    arguments: { subscriptionId: 'sub_123456' }
  };

  const mockStripe = {
    subscriptions: {
      retrieve: jest.fn(),
      update: jest.fn()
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
  });

  it('should successfully cancel a subscription', async () => {
    mockStripe.subscriptions.retrieve.mockResolvedValue({
      id: 'sub_123456',
      customer: 'cus_123456',
      status: 'active'
    });
    mockStripe.subscriptions.update.mockResolvedValue({});

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(assertAuthValidation).toHaveBeenCalledWith(mockEvent);
    expect(mockStripe.subscriptions.retrieve).toHaveBeenCalledWith(
      'sub_123456'
    );
    expect(mockStripe.subscriptions.update).toHaveBeenCalledWith('sub_123456', {
      cancel_at_period_end: true
    });
    expect(result).toEqual({
      success: true,
      message: 'SUBSCRIPTION_CANCELLED_SUCCESSFULLY'
    });
  });

  it('should handle already cancelled subscriptions', async () => {
    mockStripe.subscriptions.retrieve.mockResolvedValue({
      id: 'sub_123456',
      customer: 'cus_123456',
      status: 'canceled'
    });

    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(mockStripe.subscriptions.update).not.toHaveBeenCalled();
    expect(result).toEqual({
      success: true,
      message: 'SUBSCRIPTION_ALREADY_CANCELLED'
    });
  });

  it('should throw an error if Stripe customer ID is not found', async () => {
    (getExternalIdentifierQuery as jest.Mock).mockResolvedValue([]);

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('STRIPE_CUSTOMER_NOT_FOUND');
  });

  it('should throw an error if subscription cancellation fails', async () => {
    mockStripe.subscriptions.retrieve.mockResolvedValue({
      id: 'sub_123456',
      customer: 'cus_123456',
      status: 'active'
    });
    mockStripe.subscriptions.update.mockRejectedValue(
      new Error('Stripe API error')
    );

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('SUBSCRIPTION_CANCELLATION_FAILED');
  });
});
