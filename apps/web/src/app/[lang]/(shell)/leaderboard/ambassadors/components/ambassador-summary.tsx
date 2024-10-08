'use client';

import { listLeaderboardReferralsQuery } from '@/api/leaderboard/list-leaderboard';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { AmbassadorTable } from './ambassador-table';

export function AmbassadorSummary({ month }: { month: string }) {
  const graphqlClient = useGraphqlClient();

  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useInfiniteQuery(listLeaderboardReferralsQuery(graphqlClient, month));

  return (
    <AmbassadorTable
      month={month}
      items={data}
      isLoading={isLoading}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
    />
  );
}
