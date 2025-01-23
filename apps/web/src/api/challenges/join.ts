'use client';

import { getChallengeProgressQueryKey } from '@/api/challenges/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChallengeProgress } from './types';
import { useUpdateSocialProofInStore } from '@/api/social-proof/utils';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useJoinChallengeMutation() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();
  const updateSocialProof = useUpdateSocialProofInStore();
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();

  return useMutation({
    mutationFn: async (
      input: Parameters<typeof graphqlClient.models.ChallengeProgress.create>[0]
    ) => {
      const { data, errors } =
        await graphqlClient.models.ChallengeProgress.create(input);

      throwGraphqlError(errors);
      return data as ChallengeProgress;
    },
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData(
        getChallengeProgressQueryKey(userId ?? '', data.id),
        data
      );
      updateSocialProof(variables.entityId, (old) => ({
        joinCount: (old?.joinCount ?? 0) + 1
      }));
    }
  });
}
