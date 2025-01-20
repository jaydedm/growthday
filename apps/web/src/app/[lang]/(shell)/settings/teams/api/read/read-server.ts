import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import {
  getTeamOfferingQuery,
  getTeamQuery,
  listTeamMembersQuery
} from './query-options';

export async function getTeam() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery(getTeamQuery(graphqlClient, user?.id));
}

export async function streamTeamOffering() {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getTeamOfferingQuery(graphqlClient));
}

export async function streamTeamMembers(teamId: string | null | undefined) {
  const user = await getCurrentUserServer();
  if (!user) return;

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    listTeamMembersQuery(graphqlClient, user.id, teamId)
  );
}
