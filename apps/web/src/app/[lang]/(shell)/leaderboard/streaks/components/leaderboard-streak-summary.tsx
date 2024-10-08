'use client';

import { listLeaderboardStreaksQuery } from '@/api/leaderboard/list-leaderboard';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { LeaderboardStreakTable } from './leaderboard-streak-table';
import { useState } from 'react';

export function LeaderboardStreakSummary({ month }: { month: string }) {
  const [selectedMonth, setSelectedMonth] = useState(month);
  const graphqlClient = useGraphqlClient();

  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useInfiniteQuery(
    listLeaderboardStreaksQuery(graphqlClient, selectedMonth)
  );

  return (
    <LeaderboardStreakTable
      selectedMonth={selectedMonth}
      setSelectedMonth={setSelectedMonth}
      month={month}
      items={data}
      isLoading={isLoading}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
    />
  );
}
