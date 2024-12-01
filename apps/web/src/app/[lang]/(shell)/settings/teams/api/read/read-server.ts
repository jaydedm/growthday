import { auth } from '@/auth';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  getTeamOfferingQuery,
  getTeamQuery,
  listTeamMembersQuery
} from './query-options';

export async function getTeam() {
  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery(getTeamQuery(graphqlClient, session?.user.sub));
}

export async function streamTeamOffering() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getTeamOfferingQuery(graphqlClient));
}

export async function streamTeamMembers(
  teamId: string | null | undefined,
) {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    listTeamMembersQuery(graphqlClient, teamId)
  );
}
