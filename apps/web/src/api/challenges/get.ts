'use client';

import { authStore } from '@/stores/auth-store';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useQuery } from '@tanstack/react-query';
import { getChallengeProgressQueryKey } from './query-options';
import { ChallengeProgress } from './types';

export function useGetChallengeProgress(id?: string) {
  const userId = authStore.useTracked.userId();
  const queryKey = getChallengeProgressQueryKey(id ?? '');
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.ChallengeProgress.get(
        { id: id ?? '' }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as ChallengeProgress;
    },
    enabled: Boolean(userId && id)
  });
}
