import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import keys from 'lodash-es/keys';
import { getSubscriberInfoQuery } from './query-options';

export async function streamSubscriberInfo() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();

  if (user) {
    queryClient.prefetchQuery(getSubscriberInfoQuery(graphqlClient, user.id));
  }
}

export async function getUserEntitlements() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();

  if (user) {
    const subscriberInfo = await queryClient.fetchQuery(
      getSubscriberInfoQuery(graphqlClient, user.id)
    );
    return keys(subscriberInfo?.entitlements) ?? [];
  }

  return [];
}
