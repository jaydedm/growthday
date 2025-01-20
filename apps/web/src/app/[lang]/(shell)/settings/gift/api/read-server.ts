import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  getGiftSubscriptionOfferingsQuery,
  listGiftRecipientsQuery
} from './query-options';

export async function streamGiftSubscriptionOfferings() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getGiftSubscriptionOfferingsQuery(graphqlClient));
}

export async function streamListGiftRecipients() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();
  const user = await getCurrentUserServer();
  const owner = user?.id;

  queryClient.prefetchInfiniteQuery(
    listGiftRecipientsQuery(graphqlClient, owner)
  );
}
