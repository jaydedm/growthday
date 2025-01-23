'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { ListJournalsPageParam } from '../types';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  ListJournalsFilterInput,
  listJournalsQueryKey,
  listJournalsVariables
} from './query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export async function listJournals(filterInput: ListJournalsFilterInput = {}) {
  const user = await getCurrentUserServer();

  if (!user) return;

  const queryKey = listJournalsQueryKey(user.id, filterInput);
  const { size } = listJournalsVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  await queryClient.prefetchInfiniteQuery({
    initialPageParam: {} as ListJournalsPageParam,
    queryKey,
    queryFn: async () => {
      const { data, errors, nextToken } =
        await graphqlClient.models.Journal.listJournalByOwner(
          { owner: user.id },
          {
            limit: size,
            sortDirection: 'DESC'
          }
        );

      throwGraphqlError(errors);

      return {
        data,
        pageParam: nextToken ? { nextToken } : undefined
      };
    }
  });
}
