import { EntityType, ModelSortDirection } from '@/__generated__/API';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getEntity } from '@/api/entities/get-server';
import { listEntities } from '@/api/entities/list-server';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { FireIcon } from '@/assets/icons/menu/fire-icon';
import { PageLayout } from '@/components/layouts/page-layout';
import { PageProps } from '@/types';
import { generateEntityMetadata } from '@/utils/generate-entity-metadata';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import Timeline from '@mui/lab/Timeline';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import '@/utils/initialize-dayjs';

import dayjs from 'dayjs';
import compact from 'lodash-es/compact';
import type { Metadata } from 'next';
import { DailyFire } from './components/home/daily-fire';
import { FeaturedVideo } from './components/home/featured-video';

async function getDashboardEntity(
  entityType: EntityType,
  date?: string,
  timezone?: string
) {
  if (!timezone) {
    const user = await getCurrentUserServer();
    timezone = user?.zoneinfo ?? 'UTC';
  }

  const endOfDayTime = date
    ? dayjs.tz(date, 'DDMMYY', timezone).endOf('d').toISOString()
    : dayjs().tz(timezone).endOf('d').toISOString();

  const filterInput: ListEntitiesFilterInput = {
    entityType,
    sortDirection: ModelSortDirection.DESC,
    limit: 1,
    publishAt: { le: endOfDayTime },
  };
  const slugId = (await listEntities(filterInput))?.[0]?.slugId;
  return slugId ? getEntity({ slugId }) : undefined;
}

export async function generateMetadata({
  searchParams,
}: PageProps<
  {},
  { share?: EntityType; dt?: string; tz?: string }
>): Promise<Metadata> {
  if (searchParams.share) {
    const entity = await getDashboardEntity(
      searchParams.share,
      searchParams.dt,
      searchParams.tz
    );
    if (entity) {
      return generateEntityMetadata(entity);
    }
  }
  return {};
}

export default async function Home() {
  const [dailyfireResult, featuredVideoResult] = await Promise.allSettled([
    getDashboardEntity(EntityType.DAILYFIRE),
    getDashboardEntity(EntityType.FEATURED_VIDEO),
  ]);

  const dailyfire =
    dailyfireResult.status === 'fulfilled' ? dailyfireResult.value : undefined;

  const featuredVideo =
    featuredVideoResult.status === 'fulfilled'
      ? featuredVideoResult.value
      : undefined;

  const todoCount = compact([featuredVideo, dailyfire]).length;

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Stack spacing={2} direction="column">
          <Stack spacing={2} justifyContent="space-between">
            <Typography
              gutterBottom
              fontWeight={500}
              variant="h5"
              component="h1"
              data-testid="home-message"
            >
              <Trans id="home.message">Your day of growth</Trans>
            </Typography>
            <FireIcon>{todoCount}</FireIcon>
          </Stack>
        </Stack>
        <Timeline>
          {dailyfire && <DailyFire entity={dailyfire} />}
          {featuredVideo && <FeaturedVideo entity={featuredVideo} />}
        </Timeline>
      </PageLayout>
    </HydrationBoundary>
  );
}
