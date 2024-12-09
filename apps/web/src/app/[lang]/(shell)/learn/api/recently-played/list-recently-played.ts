import { GraphqlClient } from '@/libs/amplify/types';
import {
  DefaultError,
  QueryKey,
  UseSuspenseQueryOptions
} from '@tanstack/react-query';
import { listRecentlyPlayedQueryKey } from './query-options';
import { RecentlyPlayedItem, recentlyPlayedSelectionSet } from './types';

export function listRecentlyPlayed(
  graphqlClient: GraphqlClient,
  owner: string,
  numResults: number
): UseSuspenseQueryOptions<
  RecentlyPlayedItem[] | null,
  DefaultError,
  RecentlyPlayedItem[] | null,
  QueryKey
> {
  return {
    queryKey: listRecentlyPlayedQueryKey(),
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndLastPlayedAt(
          {
            owner: owner
          },
          {
            limit: numResults,
            filter: {
              or: [
                {
                  entityType: { eq: 'COURSE' }
                },
                {
                  entityType: { eq: 'REPLAY' }
                },
                {
                  entityType: { eq: 'GROWTH_REC' }
                }
              ]
            },
            sortDirection: 'DESC',
            selectionSet: recentlyPlayedSelectionSet
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return data as unknown as RecentlyPlayedItem[];
    }
  };
}
