'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import {
  getRecentlyPlayedQueryKey,
  listRecentlyPlayedQueryKey,
} from './query-options';
import { RecentlyPlayedItem, recentlyPlayedSelectionSet } from './types';

export async function listRecentlyPlayeds(): Promise<RecentlyPlayedItem[]> {
  const user = await getCurrentUserServer();

  if (!user) return [];

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const result = await queryClient.fetchQuery({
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
            selectionSet: recentlyPlayedSelectionSet,
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return data as unknown as RecentlyPlayedItem[];
    },
  });

  result?.forEach((recentlyPlayedItem) => {
    const queryKey = getRecentlyPlayedQueryKey({
      entityId: recentlyPlayedItem.entityId,
    });
    queryClient.setQueryData<RecentlyPlayedItem>(queryKey, recentlyPlayedItem);
  });

  return result;
}
