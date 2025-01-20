'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getChallengeProgressQueryKey } from './query-options';
import { ChallengeProgress } from './types';

export async function getChallengeProgress(id: string) {
  const user = await getCurrentUserServer();

  if (!id || !user) return;

  const queryKey = getChallengeProgressQueryKey(user?.id ?? '', id);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  await queryClient.prefetchQuery({
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.models.ChallengeProgress.get(
        { id }
      );
      if (errors?.length) {
        throw errors;
      }
      return data as ChallengeProgress;
    }
  });
}
