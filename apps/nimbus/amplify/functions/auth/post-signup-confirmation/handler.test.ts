import { brazeAxios } from '../../utils/braze';
import { createUserProfileQuery } from '../utils';
import { handler } from './handler';
import { Context, PostConfirmationTriggerEvent } from 'aws-lambda';
import { v4 as uuidv4 } from 'uuid';

// Mock the UUID generation
jest.mock('uuid', () => ({
  v4: jest.fn()
}));

jest.mock('../../utils/braze');

// Mock the AppSync client
jest.mock('../../utils/appsync-client', () => ({
  appsyncClient: {
    graphql: jest.fn()
  }
}));

// Mock the Cognito Identity Provider
jest.mock('@aws-sdk/client-cognito-identity-provider', () => {
  const mCognitoClient = {
    send: jest.fn().mockResolvedValue('mocked response')
  };
  return {
    CognitoIdentityProviderClient: jest.fn(() => mCognitoClient),
    AdminUpdateUserAttributesCommand: jest.fn()
  };
});

// Mock the Logger
jest.mock('@aws-lambda-powertools/logger', () => ({
  Logger: jest.fn().mockImplementation(() => ({
    info: jest.fn(),
    debug: jest.fn(),
    error: jest.fn()
  }))
}));

describe('Post Confirmation Lambda Handler', () => {
  let mockGraphql: jest.Mock;
  const mockUuid = 'mocked-uuid';

  beforeEach(() => {
    const mockAppSyncClient = jest.requireMock('../../utils/appsync-client');
    mockGraphql = mockAppSyncClient.appsyncClient.graphql as jest.Mock;
    mockGraphql.mockReset();
    (brazeAxios.post as jest.Mock).mockResolvedValue({ data: 'success' });
    (uuidv4 as jest.Mock).mockReturnValue(mockUuid);
  });

  it('should create a user profile successfully', async () => {
    const event: PostConfirmationTriggerEvent = {
      version: '1',
      region: 'us-west-2',
      userPoolId: 'us-west-2_123456789',
      userName: 'testuser',
      callerContext: {
        awsSdkVersion: '1.0',
        clientId: 'abcdefghijklmnop'
      },
      triggerSource: 'PostConfirmation_ConfirmSignUp',
      request: {
        userAttributes: {
          sub: 'user-sub-123',
          email: 'test@example.com'
        }
      },
      response: {}
    };

    mockGraphql.mockResolvedValue({
      data: { createUserProfile: { id: 'user-profile-id' } }
    });

    const result = await handler(event, {} as Context, jest.fn());

    expect(mockGraphql).toHaveBeenCalledWith({
      query: createUserProfileQuery,
      variables: {
        input: {
          owner: 'user-sub-123',
          publicProfileId: mockUuid,
          displayName: ''
        }
      }
    });

    expect(result).toEqual(event);
  });

  it('should throw an error if GraphQL mutation fails', async () => {
    const event: PostConfirmationTriggerEvent = {
      version: '1',
      region: 'us-west-2',
      userPoolId: 'us-west-2_123456789',
      userName: 'testuser',
      callerContext: {
        awsSdkVersion: '1.0',
        clientId: 'abcdefghijklmnop'
      },
      triggerSource: 'PostConfirmation_ConfirmSignUp',
      request: {
        userAttributes: {
          sub: 'user-sub-123',
          email: 'test@example.com'
        }
      },
      response: {}
    };

    const mockError = [{ message: 'GraphQL error' }];
    mockGraphql.mockResolvedValue({ errors: mockError });

    await expect(handler(event, {} as Context, jest.fn())).rejects.toThrow();
  });

  it('should throw an error if an exception occurs', async () => {
    const event: PostConfirmationTriggerEvent = {
      version: '1',
      region: 'us-west-2',
      userPoolId: 'us-west-2_123456789',
      userName: 'testuser',
      callerContext: {
        awsSdkVersion: '1.0',
        clientId: 'abcdefghijklmnop'
      },
      triggerSource: 'PostConfirmation_ConfirmSignUp',
      request: {
        userAttributes: {
          sub: 'user-sub-123',
          email: 'test@example.com'
        }
      },
      response: {}
    };

    const mockError = new Error('Network error');
    mockGraphql.mockRejectedValue(mockError);

    await expect(handler(event, {} as Context, jest.fn())).rejects.toEqual(
      mockError
    );
  });
});
