'use server';

import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { listRecentlyPlayedQueryKey } from './query-options';
import {
  ListRecentlyPlayedItem,
  listRecentlyPlayedSelectionSet,
} from './types';

export async function listRecentlyPlayeds(): Promise<ListRecentlyPlayedItem[]> {
  const isSignedIn = getIsSignedInServer();

  if (!isSignedIn) return [];

  const authSession = await fetchAuthSessionServer();

  const graphqlClient = getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey: listRecentlyPlayedQueryKey(),
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndLastPlayedAt(
          {
            owner: authSession.userSub ?? '',
          },
          {
            limit: 48,
            filter: {
              or: [
                {
                  entityType: { eq: 'COURSE' },
                },
                {
                  entityType: { eq: 'REPLAY' },
                },
              ],
            },
            sortDirection: 'DESC',
            selectionSet: listRecentlyPlayedSelectionSet,
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return data as unknown as ListRecentlyPlayedItem[];
    },
  });
}
