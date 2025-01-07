import { getCurrentUserServer } from '@/actions/get-current-user-server';
import {
  getDashboardCardQuery,
  getDashboardProgressQuery
} from '@/api/dashboard/get-dashboard';
import { getDashboardStreakQuery } from '@/api/dashboard/get-streak';
import { getEntityQuery } from '@/api/entities/get-entity';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { isUserDev } from '@/utils/acl';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import sortBy from 'lodash-es/sortBy';
import dynamic from 'next/dynamic';
import { DashboardCards } from './components/dashboard/dashboard-cards';
import { DashboardTabs } from './components/dashboard/dashboard-tabs';
import { DashboardStreak } from './components/dashboard/streak/dashboard-streak';
import { DashboardStreakCard } from './components/dashboard/streak/dashboard-streak-card';
import { createWeekDates } from './components/dashboard/utils/week-dates';
import { getChecklistQuery, listDailyRecurringChecklistItemsQuery } from '@/api/checklists/queries';

const DashboardDatepicker = dynamic(
  () =>
    import('./components/dashboard/devtools/dashboard-datepicker').then(
      (mod) => mod.DashboardDatepicker
    ),
  { ssr: false }
);

dayjs.extend(timezone);

// TODO: Metadata for shared urls for social sharing

export default async function Dashboard({
  searchParams
}: PageProps<{}, { date?: string }>) {
  const user = await getCurrentUserServer();
  const timezone = user?.zoneinfo || 'UTC';

  const isDevToolsEnabled = isUserDev(user);

  const date =
    isDevToolsEnabled && searchParams?.date
      ? dayjs.tz(searchParams.date, timezone).format('YYYY-MM-DD')
      : dayjs().tz(timezone).format('YYYY-MM-DD');

  const month = dayjs.tz(date, timezone).format('YYYY-MM');
  const weekDates = createWeekDates(date, timezone);
  const startOfWeek = weekDates[0];

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  if (user) {
    queryClient.prefetchQuery(
      getDashboardProgressQuery(graphqlClient, user.id, date)
    );
    queryClient.prefetchQuery(
      getDashboardStreakQuery(graphqlClient, user.id, startOfWeek)
    );
    queryClient.prefetchQuery(
      getChecklistQuery(graphqlClient, user.id, date)
    );
    queryClient.prefetchQuery(
      listDailyRecurringChecklistItemsQuery(graphqlClient, user.id)
    );
  }

  const dashboardCard = await queryClient.fetchQuery(
    getDashboardCardQuery(graphqlClient, date)
  );

  if (dashboardCard) {
    dashboardCard?.children?.forEach((card) => {
      if (card.entityId) {
        queryClient.prefetchQuery(
          getEntityQuery(graphqlClient, { id: card.entityId })
        );
      }
    });
  }

  const cards = sortBy(dashboardCard?.children, 'order').filter(
    (card) => card.type
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PageLayout>
        <DashboardTabs />
        <Stack direction="column" spacing={0.5}>
          <Stack
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
          >
            <Typography
              gutterBottom
              variant="h6"
              component="h2"
              data-testid="dashboard-streak-title"
            >
              <Trans id="dashboard.dashboard-streak-title">
                Your Daily Growth Streak
              </Trans>
            </Typography>
            {isDevToolsEnabled && <DashboardDatepicker date={date} />}
            <DashboardStreak weekDates={weekDates} date={date} />
          </Stack>
          <DashboardCards cards={cards} date={date} />
        </Stack>
        <DashboardStreakCard month={month} />
      </PageLayout>
    </HydrationBoundary>
  );
}
