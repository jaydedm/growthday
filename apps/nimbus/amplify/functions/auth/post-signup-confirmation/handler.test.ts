import { PostConfirmationTriggerEvent, Context } from 'aws-lambda';
import { appsyncClient } from '../../utils/appsync-client';
import { updateUserAttributes } from '../../utils/cognito';
import {
  createUserProfile,
  setBrazeUserAttributes,
  setupFirstpromoterAccount
} from '../utils';
import { handler } from './handler';

// Mock all dependencies
jest.mock('@aws-lambda-powertools/logger', () => ({
  Logger: jest.fn().mockImplementation(() => ({
    info: jest.fn(),
    debug: jest.fn(),
    error: jest.fn()
  }))
}));
jest.mock('../../utils/appsync-client');
jest.mock('../../utils/cognito');
jest.mock('../utils');

describe('Post Confirmation Handler', () => {
  const baseEvent: PostConfirmationTriggerEvent = {
    version: '1',
    region: 'us-west-2',
    userPoolId: 'test-pool-id',
    userName: 'test-user',
    callerContext: {
      awsSdkVersion: '1.0',
      clientId: 'test-client'
    },
    triggerSource: 'PostConfirmation_ConfirmSignUp',
    request: {
      userAttributes: {
        sub: 'test-sub-123',
        email: 'test@example.com',
        given_name: 'John',
        family_name: 'Doe'
      }
    },
    response: {}
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (setupFirstpromoterAccount as jest.Mock).mockResolvedValue('fp-123');
    (updateUserAttributes as jest.Mock).mockResolvedValue({});
    (setBrazeUserAttributes as jest.Mock).mockResolvedValue({});
    (createUserProfile as jest.Mock).mockResolvedValue({
      data: { createUserProfile: { id: 'profile-123' } }
    });
  });

  it('should successfully process a complete signup event', async () => {
    const result = await handler(baseEvent, {} as Context, () => {});

    expect(setupFirstpromoterAccount).toHaveBeenCalledWith(
      {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        customUuid: 'test-sub-123'
      },
      expect.any(Object)
    );

    expect(updateUserAttributes).toHaveBeenCalledWith(
      {
        userPoolId: 'test-pool-id',
        username: 'test-sub-123'
      },
      {
        'custom:uuid': 'test-sub-123',
        'custom:first_promoter_id': 'fp-123'
      }
    );

    expect(setBrazeUserAttributes).toHaveBeenCalledWith(
      {
        username: 'test-sub-123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'test@example.com'
      },
      expect.any(Object)
    );

    expect(createUserProfile).toHaveBeenCalledWith(
      'test-sub-123',
      { displayName: 'John Doe' },
      appsyncClient,
      expect.any(Object)
    );

    expect(result).toBe(baseEvent);
  });

  it('should handle multiple service failures gracefully', async () => {
    const brazeError = new Error('Braze API error');
    const firstPromoterError = new Error('FirstPromoter API error');

    (setBrazeUserAttributes as jest.Mock).mockRejectedValue(brazeError);
    (setupFirstpromoterAccount as jest.Mock).mockRejectedValue(
      firstPromoterError
    );

    await expect(handler(baseEvent, {} as Context, () => {})).rejects.toThrow(
      'FirstPromoter API error'
    );
  });

  it('should handle Cognito attribute update failure', async () => {
    const error = new Error('Cognito update failed');
    (updateUserAttributes as jest.Mock).mockRejectedValue(error);

    await expect(handler(baseEvent, {} as Context, () => {})).rejects.toThrow(
      'Cognito update failed'
    );
  });

  it('should handle empty FirstPromoter response', async () => {
    (setupFirstpromoterAccount as jest.Mock).mockResolvedValue('');

    await handler(baseEvent, {} as Context, () => {});

    expect(updateUserAttributes).toHaveBeenCalledWith(
      {
        userPoolId: 'test-pool-id',
        username: 'test-sub-123'
      },
      {
        'custom:uuid': 'test-sub-123',
        'custom:first_promoter_id': ''
      }
    );
  });
});
