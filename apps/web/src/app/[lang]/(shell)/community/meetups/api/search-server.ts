import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  searchExploreMeetupsQuery,
  searchGoingMeetupsQuery,
  searchHostingMeetupsQuery
} from './query-options';
import { auth } from '@/auth';

export async function streamExploreMeetups() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(searchExploreMeetupsQuery(graphqlClient));
}

export async function streamHostingMeetups() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(searchHostingMeetupsQuery(graphqlClient));
}

export async function streamGoingMeetups() {
  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    searchGoingMeetupsQuery(session?.user?.sub ?? '', graphqlClient)
  );
}
