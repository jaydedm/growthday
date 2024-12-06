import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { PurchaseTeamMutationVariables } from '@/__generated__/API';
import { v4 } from 'uuid';
import { getTeamQueryKey, Team } from './read/query-options';
import type { Schema } from '@/schema';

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

export function useInviteTeamMembers() {
  const graphql = useGraphqlClient();
  return useMutation({
    async mutationFn(input: Schema['inviteTeamMembers']['args']) {
      const { errors, data } = await graphql.mutations.inviteTeamMembers(input);

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}
