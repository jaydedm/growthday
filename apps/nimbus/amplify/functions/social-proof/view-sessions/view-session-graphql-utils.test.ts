import { GraphQLResult } from 'aws-amplify/api';
import { appsyncClient } from '../../utils/appsync-client';
import {
  fetchActiveViewSessions,
  deleteSessionById,
  fetchNextActiveSession
} from './view-session-graphql-utils';

jest.mock('../../utils/appsync-client');

describe('ViewSessionGraphQLUtils', () => {
  const mockedAppsyncClient = appsyncClient as jest.Mocked<
    typeof appsyncClient
  >;

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchActiveViewSessions', () => {
    it('should fetch active view sessions with the provided before timestamp and nextToken', async () => {
      const mockResult: GraphQLResult<any> = {
        data: {
          listActiveViewSessions: {
            items: [{ id: '1', updatedAt: '2024-08-23T00:00:00.000Z' }],
            nextToken: 'next-token'
          }
        }
      };

      mockedAppsyncClient.graphql.mockResolvedValueOnce(mockResult);

      const result = await fetchActiveViewSessions(
        '2024-08-23T00:00:00.000Z',
        'next-token'
      );

      expect(mockedAppsyncClient.graphql).toHaveBeenCalledWith({
        query: expect.anything(),
        variables: {
          before: '2024-08-23T00:00:00.000Z',
          nextToken: 'next-token'
        }
      });

      expect(result).toEqual(mockResult);
    });

    it('should handle errors in fetching active view sessions', async () => {
      mockedAppsyncClient.graphql.mockRejectedValueOnce(
        new Error('GraphQL error')
      );

      await expect(
        fetchActiveViewSessions('2024-08-23T00:00:00.000Z', null)
      ).rejects.toThrow('GraphQL error');
    });
  });

  describe('deleteSessionById', () => {
    it('should delete a session by ID', async () => {
      const mockResult: GraphQLResult<any> = {
        data: {
          deleteActiveViewSession: {
            id: '1'
          }
        }
      };

      mockedAppsyncClient.graphql.mockResolvedValueOnce(mockResult);

      const result = await deleteSessionById('1');

      expect(mockedAppsyncClient.graphql).toHaveBeenCalledWith({
        query: expect.anything(),
        variables: {
          id: '1'
        }
      });

      expect(result).toEqual(mockResult);
    });

    it('should handle errors in deleting a session by ID', async () => {
      mockedAppsyncClient.graphql.mockRejectedValueOnce(
        new Error('GraphQL error')
      );

      await expect(deleteSessionById('1')).rejects.toThrow('GraphQL error');
    });
  });

  describe('fetchNextActiveSession', () => {
    it('should fetch the next active session', async () => {
      const mockResult: GraphQLResult<any> = {
        data: {
          listActiveViewSessions: {
            nextToken: 'next-token'
          }
        }
      };

      mockedAppsyncClient.graphql.mockResolvedValueOnce(mockResult);

      const result = await fetchNextActiveSession();

      expect(mockedAppsyncClient.graphql).toHaveBeenCalledWith({
        query: expect.anything()
      });

      expect(result).toEqual(mockResult);
    });

    it('should handle errors in fetching the next active session', async () => {
      mockedAppsyncClient.graphql.mockRejectedValueOnce(
        new Error('GraphQL error')
      );

      await expect(fetchNextActiveSession()).rejects.toThrow('GraphQL error');
    });
  });
});
