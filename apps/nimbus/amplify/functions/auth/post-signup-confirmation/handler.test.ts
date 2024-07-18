import { handler } from './handler';
import { Context, PostConfirmationTriggerEvent } from 'aws-lambda';
import { createUserProfile } from './graphql';
import { v4 as uuidv4 } from 'uuid';

// Mock the UUID generation
jest.mock('uuid', () => ({
  v4: jest.fn()
}));

// Mock the AppSync client
jest.mock('./appsync-client', () => ({
  appsyncClient: {
    graphql: jest.fn()
  }
}));

// Mock the Logger
jest.mock('@aws-lambda-powertools/logger', () => ({
  Logger: jest.fn().mockImplementation(() => ({
    info: jest.fn(),
    error: jest.fn()
  }))
}));

describe('Post Confirmation Lambda Handler', () => {
  let mockGraphql: jest.Mock;
  const mockUuid = 'mocked-uuid';

  beforeEach(() => {
    const mockAppSyncClient = jest.requireMock('./appsync-client');
    mockGraphql = mockAppSyncClient.appsyncClient.graphql as jest.Mock;
    mockGraphql.mockReset();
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
      query: createUserProfile,
      variables: {
        input: {
          owner: 'user-sub-123',
          publicProfileId: mockUuid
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

    await expect(handler(event, {} as Context, jest.fn())).rejects.toEqual(
      mockError
    );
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
