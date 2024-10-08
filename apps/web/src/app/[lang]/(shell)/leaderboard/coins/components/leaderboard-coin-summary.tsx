'use client';

import { listLeaderboardCoinsQuery } from '@/api/leaderboard/list-leaderboard';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { LeaderboardCoinTable } from './leaderboard-coin-table';

export function LeaderboardCoinSummary({ month }: { month: string }) {
  const graphqlClient = useGraphqlClient();

  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useInfiniteQuery(listLeaderboardCoinsQuery(graphqlClient, month));

  return (
    <LeaderboardCoinTable
      month={month}
      items={data}
      isLoading={isLoading}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
    />
  );
}
