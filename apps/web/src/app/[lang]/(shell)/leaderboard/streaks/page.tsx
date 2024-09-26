import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getLeaderboardQuery } from '@/api/leaderboard/get-leaderboard';
import { listLeaderboardStreaksQuery } from '@/api/leaderboard/list-leaderboard';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { LeaderboardStreakSummary } from './components/leaderboard-streak-summary';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { LeaderboardHighestStreakCard } from './components/leaderboard-highest-streak-card';
import { LeaderboardRewardCard } from './components/leaderboard-reward-card';

import timezone from 'dayjs/plugin/timezone';
import dayjs from 'dayjs';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

dayjs.extend(timezone);

export default async function StreaksPage() {
  const user = await getCurrentUserServer();
  const timezone = user?.zoneinfo || 'UTC';
  const month = dayjs().tz(timezone).startOf('M').format('YYYY-MM');

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    listLeaderboardStreaksQuery(graphqlClient, month)
  );

  if (user) {
    queryClient.prefetchQuery(
      getLeaderboardQuery(graphqlClient, user.id, month)
    );
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{ backgroundColor: 'background.default' }}
        padding={{ xs: '16px 0', lg: 4 }}
        spacing={{ xs: 2, lg: 4 }}
      >
        <Box flex={1}>
          <LeaderboardHighestStreakCard month={month} />
        </Box>
        <Box flex={4}>
          <LeaderboardRewardCard month={month} />
        </Box>
      </Stack>
      <LeaderboardStreakSummary month={month} />
    </HydrationBoundary>
  );
}
