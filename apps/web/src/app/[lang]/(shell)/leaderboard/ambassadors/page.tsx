import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getLeaderboardQuery } from '@/api/leaderboard/get-leaderboard';
import { listLeaderboardReferralsQuery } from '@/api/leaderboard/list-leaderboard';
import {
  getReferralProfileQuery,
  getReferralEarningsSummaryQuery
} from '@/api/referrals/get-referrals';
import { AmbassadorStats } from './components/ambassador-stats';
import { AmbassadorProfile } from './components/ambassador-profile';
import { AmbassadorGuidelines } from './components/ambassador-guidelines';
import { AmbassadorSummary } from './components/ambassador-summary';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import Grid from '@mui/material/Unstable_Grid2';

dayjs.extend(timezone);

export default async function AmbassadorsPage() {
  const user = await getCurrentUserServer();
  const timezone = user?.zoneinfo || 'UTC';
  const startDate = dayjs().tz(timezone).startOf('M').format('YYYY-MM-DD');
  const month = dayjs().tz(timezone).startOf('M').format('YYYY-MM');

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchInfiniteQuery(
    listLeaderboardReferralsQuery(graphqlClient, month)
  );

  if (user) {
    queryClient.prefetchQuery(
      getLeaderboardQuery(graphqlClient, user.id, month)
    );
    queryClient.prefetchQuery(getReferralProfileQuery(graphqlClient, user.id));
    queryClient.prefetchQuery(
      getReferralEarningsSummaryQuery(graphqlClient, user.id, startDate)
    );
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Grid
        container
        sx={{ backgroundColor: 'background.default' }}
        spacing={2}
        margin={0}
        padding={1}
      >
        <AmbassadorGuidelines />
        <AmbassadorProfile />
        <AmbassadorStats month={month} startDate={startDate} />
      </Grid>
      <AmbassadorSummary month={month} />
    </HydrationBoundary>
  );
}
