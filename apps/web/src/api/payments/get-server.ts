'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getSubscriberInfoQuery } from '@/api/payments/get';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';

export async function streamSubscriberInfo() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();

  if (user) {
    queryClient.prefetchQuery(getSubscriberInfoQuery(graphqlClient, user.id));
  }
}
