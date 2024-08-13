'use client';

import { getChallengeProgressQueryKey } from '@/api/challenges/query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChallengeProgress } from './types';

export function useUpdateChallengeProgressMutation() {
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      input: Parameters<typeof graphqlClient.models.ChallengeProgress.update>[0]
    ) => {
      const { data, errors } =
        await graphqlClient.models.ChallengeProgress.update(input);

      if (errors?.length) {
        throw errors;
      }
      return data as ChallengeProgress;
    },
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData(getChallengeProgressQueryKey(data.id), data);
    }
  });
}
