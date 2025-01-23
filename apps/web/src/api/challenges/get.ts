'use client';

import { useAuthStore } from '@/stores/auth-store-provider';

import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery } from '@tanstack/react-query';
import { getChallengeProgressQueryKey } from './query-options';
import { ChallengeProgress } from './types';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useGetChallengeProgress(id?: string) {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const queryKey = getChallengeProgressQueryKey(userId ?? '', id ?? '');
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.ChallengeProgress.get(
        { id: id ?? '' }
      );
      throwGraphqlError(errors);
      return data as ChallengeProgress;
    },
    enabled: Boolean(userId && id)
  });
}
