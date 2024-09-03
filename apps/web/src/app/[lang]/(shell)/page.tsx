import { getCurrentUserServer } from '@/actions/get-current-user-server';
import {
  getDashboardCard,
  getDashboardProgress
} from '@/api/dashboard/get-server';
import compact from 'lodash-es/compact';
import { DashboardLayout } from './components/dashboard/dashboard-layout';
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

  const date = '2024-09-02';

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
      <DashboardLayout date={date} />
    </HydrationBoundary>
  );
}
