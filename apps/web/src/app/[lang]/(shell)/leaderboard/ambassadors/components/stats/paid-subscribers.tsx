'use client';

import { getLeaderboardQuery } from '@/api/leaderboard/get-leaderboard';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useSuspenseQuery } from '@tanstack/react-query';

export function PaidSubscribers({ month }: { month: string }) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  const { data } = useSuspenseQuery(
    getLeaderboardQuery(graphqlClient, owner, month)
  );
  return data?.totalReferralsCount ?? 0;
}
