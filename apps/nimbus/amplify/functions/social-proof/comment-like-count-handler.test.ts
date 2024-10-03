import type { DynamoDBStreamEvent } from 'aws-lambda';
import {
  getCommentQuery,
  updateCommentMutation
} from './comment-count-handler';
import { handler } from './comment-like-count-handler';

// Mocking the AppSync client to simulate GraphQL responses
jest.mock('../utils/appsync-client', () => {
  return {
    appsyncClient: {
      graphql: jest.fn()
    }
  };
});

// Mock the Logger
jest.mock('@aws-lambda-powertools/logger', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      debug: jest.fn(),
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn()
    }))
  };
});

describe('Social Proof in Replies Count Handler', () => {
  // Define a mock for the graphql method of the appsyncClient
  let mockGraphql: jest.Mock<
    { data: Record<string, any> },
    [{ query: string; variables: Record<string, any> }]
  >;

  // Reset the mock before each test to ensure a clean state
  beforeEach(() => {
    const mockAppSyncClient: typeof import('../utils/appsync-client') =
      jest.requireMock('../utils/appsync-client');
    mockGraphql = mockAppSyncClient.appsyncClient.graphql as jest.Mock;
    mockGraphql.mockReset();
  });

  it('should increment count', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '2',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              commentId: { S: 'comment-id-1' }
            },
            SequenceNumber: '2'
          }
        }
      ]
    };

    // Mock GraphQL responses for getSocialProofQuery to return an existing social proof
    mockGraphql.mockImplementation((input) => {
      if (input.query === getCommentQuery) {
        return {
          data: {
            getComment: {
              id: 'comment-id-1',
              commentsCount: 1,
              likesCount: 0,
              version: 1
            }
          }
        };
      }
      return { data: {} };
    });

    // Invoke the handler function with the mocked event
    const response = await handler(event);

    // Verify that the handler calls the update with correct new count and version
    expect(mockGraphql).toHaveBeenCalledWith({
      query: updateCommentMutation,
      variables: {
        condition: {
          version: {
            eq: 1
          }
        },
        input: {
          id: 'comment-id-1',
          likesCount: 1,
          version: 2
        }
      }
    });

    // Verify that the handler returns an empty batchItemFailures array
    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should decrement count', async () => {
    // Mock event simulating a "REMOVE" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '4',
          eventName: 'REMOVE',
          dynamodb: {
            OldImage: {
              commentId: { S: 'comment-id-4' }
            },
            SequenceNumber: '4'
          }
        }
      ]
    };

    // Mock GraphQL responses for getSocialProofQuery to return an existing social proof
    mockGraphql.mockImplementation((input) => {
      if (input.query === getCommentQuery) {
        return {
          data: {
            getComment: {
              id: 'comment-id-4',
              commentsCount: 1,
              likesCount: 2,
              version: 1
            }
          }
        };
      }
      return { data: {} };
    });

    // Invoke the handler function with the mocked event
    const response = await handler(event);

    // Verify that the handler calls the update with correct new count and version
    expect(mockGraphql).toHaveBeenCalledWith({
      query: updateCommentMutation,
      variables: {
        condition: {
          version: {
            eq: 1
          }
        },
        input: {
          id: 'comment-id-4',
          likesCount: 1,
          version: 2
        }
      }
    });

    expect(response).toEqual({ batchItemFailures: [] });
  });
});
