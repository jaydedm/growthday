import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import {
  PurchaseTeamMutationVariables, CreateTeamMemberInput,
  TeamMemberSubscriptionState
} from '@/__generated__/API';
import { getTeamQueryKey, Team } from './read/query-options';
import dayjs from 'dayjs';

export function usePurchaseTeam() {
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  const owner = authStore.useTracked.userId();
  return useMutation({
    async mutationFn(input: PurchaseTeamMutationVariables) {
      const { errors, data } = await graphql.mutations.purchaseTeam(input);

      if (errors?.length) {
        throw errors;
      }

      return data;
    },
    onSuccess(response) {
      queryClient.setQueryData<Team>(getTeamQueryKey(), response as Team);
    }
  });
}

export function useCreateTeamMember(teamId: string) {
  const graphql = useGraphqlClient();
  return useMutation({
    async mutationFn(
      input: Pick<CreateTeamMemberInput, 'email' | 'firstName' | 'lastName'>
    ) {
      const { errors, data } = await graphql.models.TeamMember.create({
        subscriptionState: TeamMemberSubscriptionState.ACTIVE,
        createdAt: dayjs.tz().toISOString(),
        teamId,
        ...input
      });

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}
