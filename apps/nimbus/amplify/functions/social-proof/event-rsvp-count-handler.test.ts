import type { Context, DynamoDBStreamEvent } from 'aws-lambda';
import { updateMeetupMutation } from '../mutations/meetups/graphql/graphql-mutations';
import { getMeetupQuery } from '../mutations/meetups/graphql/graphql-queries';
import { handler } from './event-rsvp-count-handler';
import {
  createSocialProofMutation,
  getSocialProofQuery,
  updateSocialProofMutation
} from './graphql';

// Mocking the AppSync client to simulate GraphQL responses.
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

describe('Social Proof Event RSVP Count Handler', () => {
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

  it('should create a new social proof if none exists', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '1',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              parentId: { S: 'entity-id-1' }
            },
            SequenceNumber: '1'
          }
        }
      ]
    };

    // Mock GraphQL response for getSocialProofQuery to return null
    mockGraphql.mockImplementation((input) => {
      if (input.query === getSocialProofQuery) {
        return { data: { getSocialProof: null } };
      }

      return { data: {} };
    });

    // Invoke the handler function with the mocked event
    const response = await handler(event, {} as Context, jest.fn());

    // Verify that the handler fetches the social proof for the inserted entity
    expect(mockGraphql).toHaveBeenCalledWith({
      query: getSocialProofQuery,
      variables: { parentId: 'entity-id-1' }
    });

    // Verify that the creates a new social proof with 1 like count
    expect(mockGraphql).toHaveBeenCalledWith({
      query: createSocialProofMutation,
      variables: {
        input: {
          parentId: 'entity-id-1',
          entityId: 'entity-id-1',
          rsvpCount: 1
        }
      }
    });

    // Verify that the handler returns an empty batchItemFailures array
    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should increment count for an existing social proof', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '2',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              parentId: { S: 'entity-id-2' }
            },
            SequenceNumber: '2'
          }
        }
      ]
    };

    // Mock GraphQL responses for getSocialProofQuery to return an existing social proof
    mockGraphql.mockImplementation((input) => {
      if (input.query === getSocialProofQuery) {
        return {
          data: {
            getSocialProof: {
              parentId: 'entity-id-2',
              commentsCount: 0,
              rsvpCount: 1,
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
      query: getSocialProofQuery,
      variables: { parentId: 'entity-id-2' }
    });

    // Verify that the handler calls the update with correct new count and version
    expect(mockGraphql).toHaveBeenCalledWith({
      query: updateSocialProofMutation,
      variables: {
        condition: {
          version: {
            eq: 1
          }
        },
        input: {
          parentId: 'entity-id-2',
          rsvpCount: 2,
          version: 2
        }
      }
    });

    // Verify that the handler returns an empty batchItemFailures array
    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should decrement count for an existing social proof', async () => {
    // Mock event simulating a "REMOVE" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '4',
          eventName: 'REMOVE',
          dynamodb: {
            OldImage: {
              parentId: { S: 'entity-id-4' }
            },
            SequenceNumber: '4'
          }
        }
      ]
    };

    // Mock GraphQL responses for getSocialProofQuery to return an existing social proof
    mockGraphql.mockImplementation((input) => {
      if (input.query === getSocialProofQuery) {
        return {
          data: {
            getSocialProof: {
              parentId: 'entity-id-4',
              rsvpCount: 2,
              likesCount: 0,
              commentsCount: 0,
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
      query: getSocialProofQuery,
      variables: { parentId: 'entity-id-4' }
    });

    // Verify that the handler calls the update with correct new count and version
    expect(mockGraphql).toHaveBeenCalledWith({
      query: updateSocialProofMutation,
      variables: {
        condition: {
          version: {
            eq: 1
          }
        },
        input: {
          parentId: 'entity-id-4',
          rsvpCount: 1,
          version: 2
        }
      }
    });

    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should handle event rsvp errors gracefully', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '3',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              parentId: { S: 'entity-id-3' }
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
      query: getSocialProofQuery,
      variables: { parentId: 'entity-id-3' }
    });

    // Verify that the handler returns a batchItemFailures array containing the sequence number
    expect(response).toEqual({ batchItemFailures: [{ itemIdentifier: '3' }] });
  });

  it('should increment existing meetup rsvp count', async () => {
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '7',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              parentId: { S: 'meetup-id-2' },
              parentType: { S: 'MEETUP' }
            },
            SequenceNumber: '7'
          }
        }
      ]
    };

    mockGraphql.mockImplementation((input) => {
      if (input.query === getMeetupQuery) {
        return {
          data: {
            getMeetup: {
              slugId: 'meetup-id-2',
              version: 1,
              rsvpCount: 0
            }
          }
        };
      }
      return { data: {} };
    });

    const response = await handler(event, {} as Context, jest.fn());

    expect(mockGraphql).toHaveBeenCalledWith({
      query: getMeetupQuery,
      variables: { slugId: 'meetup-id-2' }
    });

    expect(mockGraphql).toHaveBeenCalledWith({
      query: updateMeetupMutation,
      variables: {
        condition: {
          version: {
            eq: 1
          }
        },
        input: {
          slugId: 'meetup-id-2',
          rsvpCount: 1,
          version: 2
        }
      }
    });

    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should decrememnt existing meetup rsvp count', async () => {
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '7',
          eventName: 'REMOVE',
          dynamodb: {
            OldImage: {
              parentId: { S: 'meetup-id-3' },
              parentType: { S: 'MEETUP' }
            },
            SequenceNumber: '7'
          }
        }
      ]
    };

    mockGraphql.mockImplementation((input) => {
      if (input.query === getMeetupQuery) {
        return {
          data: {
            getMeetup: {
              slugId: 'meetup-id-3',
              version: 2,
              rsvpCount: 1
            }
          }
        };
      }
      return { data: {} };
    });

    const response = await handler(event, {} as Context, jest.fn());

    expect(mockGraphql).toHaveBeenCalledWith({
      query: getMeetupQuery,
      variables: { slugId: 'meetup-id-3' }
    });

    expect(mockGraphql).toHaveBeenCalledWith({
      query: updateMeetupMutation,
      variables: {
        condition: {
          version: {
            eq: 2
          }
        },
        input: {
          slugId: 'meetup-id-3',
          rsvpCount: 0,
          version: 3
        }
      }
    });

    expect(response).toEqual({ batchItemFailures: [] });
  });

  it('should handle meetup rsvp errors gracefully', async () => {
    // Mock event simulating an "INSERT" operation in DynamoDB
    const event: DynamoDBStreamEvent = {
      Records: [
        {
          eventID: '3',
          eventName: 'INSERT',
          dynamodb: {
            NewImage: {
              parentId: { S: 'entity-id-3' },
              parentType: { S: 'MEETUP' }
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
      query: getMeetupQuery,
      variables: { slugId: 'entity-id-3' }
    });

    // Verify that the handler returns a batchItemFailures array containing the sequence number
    expect(response).toEqual({ batchItemFailures: [{ itemIdentifier: '3' }] });
  });
});
