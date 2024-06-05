import { EntityType, ModelSortDirection } from '@/__generated__/API';
import { fetchUserAttributesServer } from '@/actions/fetch-user-attributes-server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { getEntity } from '@/api/entities/get-server';
import { listEntities } from '@/api/entities/list-server';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { FireIcon } from '@/assets/icons/menu/fire-icon';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import Timeline from '@mui/lab/Timeline';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import '@/utils/extend-dayjs';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

import dayjs from 'dayjs';
import compact from 'lodash-es/compact';
import { DailyFire } from './components/home/daily-fire';
import { FeaturedVideo } from './components/home/featured-video';

export default async function Home() {
  const queryClient = getServerQueryClient();
  const user = getIsSignedInServer() ? await fetchUserAttributesServer() : null;

  const timezone = user?.zoneinfo ?? 'UTC';
  const endOfDayTime = dayjs().tz(timezone).endOf('d').toISOString();
  const dailyFireFilterInput: ListEntitiesFilterInput = {
    entityType: EntityType.DAILYFIRE,
    sortDirection: ModelSortDirection.DESC,
    limit: 1,
    publishAt: { le: endOfDayTime },
  };
  const featuredVideoFilterInput: ListEntitiesFilterInput = {
    entityType: EntityType.FEATURED_VIDEO,
    sortDirection: ModelSortDirection.DESC,
    limit: 1,
    publishAt: { le: endOfDayTime },
  };

  const [dailyFireSlugId, featuredVideoSlugId] = await Promise.all([
    (await listEntities(dailyFireFilterInput))?.[0]?.slugId,
    (await listEntities(featuredVideoFilterInput))?.[0]?.slugId,
  ]);

  const [dailyfire, featuredVideo] = await Promise.all([
    dailyFireSlugId ? getEntity({ slugId: dailyFireSlugId }) : undefined,
    featuredVideoSlugId
      ? getEntity({ slugId: featuredVideoSlugId })
      : undefined,
  ]);

  const todoCount = compact([featuredVideo, dailyfire]).length;

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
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
