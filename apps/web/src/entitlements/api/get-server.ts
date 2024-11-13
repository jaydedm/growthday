import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getEntitlementsQuery } from './query-options';

export async function streamUserEntitlements() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();

  if (user) {
    queryClient.prefetchQuery(getEntitlementsQuery(graphqlClient, user.id));
  }
}

export async function getUserEntitlements() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();

  if (user) {
    return queryClient.fetchQuery(getEntitlementsQuery(graphqlClient, user.id));
  }

  return [];
}
