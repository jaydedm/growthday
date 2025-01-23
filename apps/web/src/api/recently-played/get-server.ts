'use server';

import { getServerQueryClient } from '@/libs/react-query/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import {
  getRecentlyPlayedQueryKey,
  getRecentlyPlayedVariables,
  RecentlyPlayedFilterInput
} from '@/app/[lang]/(shell)/learn/api/recently-played/query-options';
import { RecentlyPlayedItem } from '@/app/[lang]/(shell)/learn/api/recently-played/types';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export async function getRecentlyPlayed(
  filterInput: RecentlyPlayedFilterInput
) {
  const user = await getCurrentUserServer();

  if (!user) return;

  const queryKey = getRecentlyPlayedQueryKey(user?.id ?? '', filterInput);
  const variables = getRecentlyPlayedVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery({
    queryKey,
    async queryFn() {
      const { data, errors } =
        await graphqlClient.models.RecentlyPlayed.listRecentlyPlayedByOwnerAndEntityId(
          {
            owner: user.id,
            entityId: { eq: variables.entityId }
          }
        );
      throwGraphqlError(errors);
      return data?.[0] as unknown as RecentlyPlayedItem | null;
    }
  });
}
