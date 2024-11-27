import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  getGiftSubscriptionOfferingsQuery,
  listGiftRecipientsQuery
} from './query-options';
import { auth } from '@/auth';

export async function streamGiftSubscriptionOfferings() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getGiftSubscriptionOfferingsQuery(graphqlClient));
}

export async function streamListGiftRecipients() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();
  const session = await auth();
  const owner = session?.user.sub;

  queryClient.prefetchInfiniteQuery(
    listGiftRecipientsQuery(graphqlClient, owner)
  );
}
