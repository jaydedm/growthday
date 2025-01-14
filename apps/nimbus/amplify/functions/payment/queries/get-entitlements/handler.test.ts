import { handler } from './handler';
import { getUserAttributes } from '../../../utils/cognito';
import { getCustomerInfo } from '../../../utils/revenue-cat';
import { assertAuthValidation } from '../../../utils/validations';

// Mock the external dependencies
jest.mock('../../../utils/cognito');
jest.mock('../../../utils/revenue-cat');
jest.mock('../../../utils/validations');
jest.mock(
  '$amplify/env/get-entitlements',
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

describe('GetEntitlements Handler', () => {
  const mockEvent = {
    identity: {
      username: 'testUser'
    }
  };

  const mockUserAttributes = {
    'custom:uuid': 'test-uuid'
  };

  const mockCustomerInfo = {
    entitlements: {
      pro: {
        isActive: true
      }
    },
    subscriptions: {
      monthly: {
        isActive: true
      }
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (getUserAttributes as jest.Mock).mockResolvedValue(mockUserAttributes);
    (getCustomerInfo as jest.Mock).mockResolvedValue(mockCustomerInfo);
  });

  it('should retrieve entitlements for a valid user', async () => {
    const result = await handler(mockEvent as any, {} as any, jest.fn());

    expect(assertAuthValidation).toHaveBeenCalledWith(mockEvent);
    expect(getCustomerInfo).toHaveBeenCalledWith('test-uuid');
    expect(result).toEqual(mockCustomerInfo);
  });

  it('should throw an error if UUID is not found in user attributes', async () => {
    (getUserAttributes as jest.Mock).mockResolvedValue({});

    await expect(
      handler({ identity: {} } as any, {} as any, jest.fn())
    ).rejects.toThrow('UUID_NOT_FOUND');
  });

  it('should throw an error if getUserAttributes fails', async () => {
    const mockError = new Error('Cognito error');
    (getUserAttributes as jest.Mock).mockRejectedValue(mockError);

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('Cognito error');
  });

  it('should throw an error if getCustomerInfo fails', async () => {
    const mockError = new Error('RevenueCat error');
    (getCustomerInfo as jest.Mock).mockRejectedValue(mockError);

    await expect(
      handler(mockEvent as any, {} as any, jest.fn())
    ).rejects.toThrow('RevenueCat error');
  });
});
