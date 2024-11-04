import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getLeaderboardQuery } from '@/api/leaderboard/get-leaderboard';
import { listLeaderboardCoinsQuery } from '@/api/leaderboard/list-leaderboard';
import { getCurrentUserProfileQuery } from '@/app/[lang]/(shell)/profile/api/user-profile/read/query-options';
import Stack from '@mui/material/Stack';
import { LeaderboardTotalCoinsCard } from './components/leaderboard-total-coins-card';
import { LeaderboardCoinSummary } from './components/leaderboard-coin-summary';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { LeaderboardMonthCoinsCard } from './components/leaderboard-month-coins-card';
import { LeaderboardCoinMessageCard } from './components/leaderboard-coin-message-card';

import timezone from 'dayjs/plugin/timezone';
import dayjs from 'dayjs';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import Box from '@mui/material/Box';

dayjs.extend(timezone);

export default async function CoinsPage() {
  const user = await getCurrentUserServer();
  const timezone = user?.zoneinfo || 'UTC';
  const month = dayjs().tz(timezone).startOf('M').format('YYYY-MM');

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    listLeaderboardCoinsQuery(graphqlClient, month)
  );

  if (user) {
    queryClient.prefetchQuery(
      getLeaderboardQuery(graphqlClient, user.id, month)
    );
    queryClient.prefetchQuery(
      getCurrentUserProfileQuery(user.id, graphqlClient)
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
          <LeaderboardMonthCoinsCard month={month} />
        </Box>
        <Box flex={1}>
          <LeaderboardTotalCoinsCard />
        </Box>
        <Box flex={3}>
          <LeaderboardCoinMessageCard month={month} />
        </Box>
      </Stack>
      <LeaderboardCoinSummary month={month} />
    </HydrationBoundary>
  );
}
