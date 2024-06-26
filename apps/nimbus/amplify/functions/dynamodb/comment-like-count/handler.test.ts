import { handler } from './handler';
import type { Context, DynamoDBStreamEvent } from 'aws-lambda';
import { getCommentQuery, updateCommentMutation } from './graphql';

// Mocking the AppSync client to simulate GraphQL responses
jest.mock('./appsync-client', () => {
  return {
    appsyncClient: {
      graphql: jest.fn()
    }
  };
});

describe('Comment Likes Count Handler', () => {
  // Define a mock for the graphql method of the appsyncClient
  let mockGraphql: jest.Mock<
    { data: Record<string, any> },
    [{ query: string; variables: Record<string, any> }]
  >;

  // Reset the mock before each test to ensure a clean state
  beforeEach(() => {
    const mockAppSyncClient: typeof import('./appsync-client') =
      jest.requireMock('./appsync-client');
    mockGraphql = mockAppSyncClient.appsyncClient.graphql as jest.Mock;
    mockGraphql.mockReset();
  });

  it('should increment the likes count for an existing comment', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '1',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              commentId: { S: 'comment-id-1' }
            },
            SequenceNumber: '1'
          }
        }
      ]
    };

    // Mock GraphQL responses for getCommentQuery to return an existing comment
    mockGraphql.mockImplementation((input) => {
      if (input.query === getCommentQuery) {
        return {
          data: {
            getComment: {
              commentId: 'comment-id-1',
              likesCount: 1,
              version: 1
            }
          }
        };
      }
      return { data: {} };
    });

    // Invoke the handler function with the mocked event
    const response = await handler(event, {} as Context, jest.fn());

    expect(mockGraphql).toHaveBeenCalledWith({
      query: getCommentQuery,
      variables: { commentId: 'comment-id-1' }
    });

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
          version: 2,
          likesCount: 2
        }
      }
    });

    // Verify that the handler returns an empty batchItemFailures array
    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should decrement the likes count for an existing comment', async () => {
    // Mock event simulating a "REMOVE" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '2',
          eventName: 'REMOVE',
          dynamodb: {
            OldImage: {
              commentId: { S: 'comment-id-2' }
            },
            SequenceNumber: '2'
          }
        }
      ]
    };

    // Mock GraphQL responses for getCommentQuery to return an existing comment
    mockGraphql.mockImplementation((input) => {
      if (input.query === getCommentQuery) {
        return {
          data: {
            getComment: {
              commentId: 'comment-id-2',
              likesCount: 1,
              version: 1
            }
          }
        };
      }
      return { data: {} };
    });

    // Invoke the handler function with the mocked event
    const response = await handler(event, {} as Context, jest.fn());

    expect(mockGraphql).toHaveBeenCalledWith({
      query: getCommentQuery,
      variables: { commentId: 'comment-id-2' }
    });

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
          id: 'comment-id-2',
          version: 2,
          likesCount: 0
        }
      }
    });

    // Verify that the handler returns an empty batchItemFailures array
    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should handle errors gracefully', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '3',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              commentId: { S: 'comment-id-3' }
            },
            SequenceNumber: '3'
          }
        }
      ]
    };

    // Mock the graphql method to throw an error
    mockGraphql.mockImplementation(() => {
      throw new Error('GraphQL error');
    });

    // Invoke the handler function with the mocked event
    const response = await handler(event, {} as Context, jest.fn());

    expect(mockGraphql).toHaveBeenCalledWith({
      query: getCommentQuery,
      variables: { commentId: 'comment-id-3' }
    });

    // Verify that the handler returns a batchItemFailures array containing the sequence number
    expect(response).toEqual({ batchItemFailures: [{ itemIdentifier: '3' }] });
  });

  it('should skip processing if no commentId is found in the record', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '4',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              entityId: { S: 'entity-id-4' } // Incorrect attribute
            },
            SequenceNumber: '4'
          }
        }
      ]
    };

    // Invoke the handler function with the mocked event
    const response = await handler(event, {} as Context, jest.fn());

    // Verify that the GraphQL client was never called
    expect(mockGraphql).not.toHaveBeenCalled();

    // Verify that the handler returns an empty batchItemFailures array
    expect(response).toEqual({ batchItemFailures: [] });
  });
});
