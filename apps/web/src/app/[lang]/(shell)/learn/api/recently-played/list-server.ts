'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { listRecentlyPlayedQueryKey } from './query-options';
import {
  ListRecentlyPlayedItem,
  listRecentlyPlayedSelectionSet,
} from './types';

export async function listRecentlyPlayeds(): Promise<ListRecentlyPlayedItem[]> {
  const user = await getCurrentUserServer();

  if (!user) return [];

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey: listRecentlyPlayedQueryKey(),
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndLastPlayedAt(
          {
            owner: user.sub,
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
