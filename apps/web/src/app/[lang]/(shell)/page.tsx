import { getCurrentUserServer } from '@/actions/get-current-user-server';
import {
  getDashboardCard,
  getDashboardProgress
} from '@/api/dashboard/get-server';
import { DashboardLayout } from './components/dashboard/dashboard-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

import '@/libs/dayjs';
import dayjs from 'dayjs';

// TODO: Metadata for shared urls for social sharing

export default async function Dashboard() {
  const user = await getCurrentUserServer();
  const timezone = user?.zoneinfo ?? 'UTC';
  // const date = dayjs().tz(timezone).format('YYYY-MM-DD');

  const date = '2024-09-02';

  getDashboardCard(date);
  getDashboardProgress(user?.id ?? '', date);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <DashboardLayout date={date} />
    </HydrationBoundary>
  );
}
