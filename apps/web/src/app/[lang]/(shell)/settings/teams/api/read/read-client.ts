import {
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery
} from '@tanstack/react-query';
import {
  getTeamOfferingQuery,
  getTeamProratedPriceKey,
  getTeamQuery,
  listTeamMembersQuery,
  TeamProratedAmountInput
} from './query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';

export function useGetTeam() {
  const authStore = useAuthStore();
  const graphql = useGraphqlClient();
  const owner = authStore.useTracked.userId();
  return useQuery(getTeamQuery(graphql, owner));
}

export function useStreamTeamOffering() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(getTeamOfferingQuery(graphqlClient));
}

export function useStreamTeamMembers(teamId: string | null | undefined) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId();
  const graphqlClient = useGraphqlClient();

  return useSuspenseInfiniteQuery(
    listTeamMembersQuery(graphqlClient, owner ?? '', teamId)
  );
}

export function useGetTeamProratedPrice(
  input: TeamProratedAmountInput,
  enabled = true
) {
  const graphql = useGraphqlClient();

  return useQuery(getTeamProratedPriceKey(graphql, input, enabled));
}
