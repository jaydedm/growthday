import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getDashboardCard } from '@/api/dashboard/get-server';
import { DashboardStreakCard } from '@/app/[lang]/(shell)/components/dashboard/streak/dashboard-streak-card';
import { DashboardCards } from './components/dashboard/dashboard-cards';
import { DashboardStreak } from './components/dashboard/streak/dashboard-streak';
import { DashboardTabs } from './components/dashboard/dashboard-tabs';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import compact from 'lodash-es/compact';
import { getServerQueryClient } from '@/libs/react-query/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

import '@/libs/dayjs';
import dayjs from 'dayjs';
import { getEntity } from '@/api/entities/get-server';

// TODO: Metadata for shared urls for social sharing

export default async function Dashboard() {
  const user = await getCurrentUserServer();
  const timezone = user?.zoneinfo ?? 'UTC';
  // const date = dayjs().tz(timezone).format('YYYY-MM-DD');
  // const month = dayjs().tz(timezone).format('YYYY-MM');

  const date = '2024-09-02';
  const month = '2024-09';

  try {
    const dashboardCard = await getDashboardCard(date);

    const entityIds = compact(
      dashboardCard?.children?.map((child) => child.entityId)
    );

    if (entityIds.length) {
      await Promise.allSettled(
        entityIds.map((slugId) => getEntity({ slugId }))
      );
    }
  } catch (e) {
    // silent failure, client side hydration would work on error
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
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
                Your daily growth streak
              </Trans>
            </Typography>
            <DashboardStreak date={date} />
          </Stack>
          <DashboardCards date={date} />
        </Stack>
        <DashboardStreakCard month={month} />
      </PageLayout>
    </HydrationBoundary>
  );
}
