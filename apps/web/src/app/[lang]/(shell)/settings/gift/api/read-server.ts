import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getGiftSubscriptionOfferingsQuery } from './query-options';

export async function streamGiftSubscriptionOfferings() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(
    getGiftSubscriptionOfferingsQuery(graphqlClient)
  );
}
