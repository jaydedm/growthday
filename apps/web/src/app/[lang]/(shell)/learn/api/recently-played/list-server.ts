'use server';

import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { getEntity } from '@/api/entities/get-server';
import { EntityItem } from '@/api/entities/types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { listRecentlyPlayedQueryKey } from './query-options';
import {
  ListRecentlyPlayedItem,
  listRecentlyPlayedSelectionSet,
} from './types';

export async function listRecentlyPlayedWithEntities(): Promise<{
  entities: EntityItem[];
  recentlyPlayed: ListRecentlyPlayedItem[];
}> {
  const isSignedIn = getIsSignedInServer();

  if (!isSignedIn)
    return {
      entities: [],
      recentlyPlayed: [],
    };

  const authSession = await fetchAuthSessionServer();

  const graphqlClient = getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const recentlyPlayed = await queryClient.fetchQuery({
    queryKey: listRecentlyPlayedQueryKey(),
    queryFn: async () => {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndLastPlayedAt(
          {
            owner: authSession.userSub ?? '',
          },
          {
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

  const entities = await Promise.all(
    recentlyPlayed.map(({ entityId }) => getEntity({ slugId: entityId }))
  );

  return {
    entities,
    recentlyPlayed,
  };
}
