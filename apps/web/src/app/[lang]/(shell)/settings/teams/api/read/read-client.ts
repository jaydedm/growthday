import {
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery
} from '@tanstack/react-query';
import {
  getTeamOfferingQuery,
  getTeamQuery,
  listTeamMembersQuery
} from './query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';

export function useGetTeam() {
  const graphql = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  return useQuery(getTeamQuery(graphql, owner));
}

export function useStreamTeamOffering() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(getTeamOfferingQuery(graphqlClient));
}

export function useStreamTeamMembers(teamId: string | null | undefined) {
  const graphqlClient = useGraphqlClient();

  return useSuspenseInfiniteQuery(listTeamMembersQuery(graphqlClient, teamId));
}
