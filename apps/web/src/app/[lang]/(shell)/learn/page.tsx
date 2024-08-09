import { EntityType } from '@/__generated__/API';
import { listEntities } from '@/api/entities/list-server';
import { listRecentlyPlayeds } from './api/recently-played/list-server';
import { EntityCarousel } from './components/layouts/entity-carousel';
import { RecentlyPlayedCarousel } from './components/recently-played/recently-played-carousel';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

export default async function LearnPage() {
  // @ts-ignore
  const [courses, replays, challenges, recentPlayeds] = await Promise.all([
    listEntities({ entityType: EntityType.COURSE }),
    listEntities({ entityType: EntityType.REPLAY }),
    listRecentlyPlayeds()
  ]);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Stack spacing={4} direction="column">
          <Stack spacing={4} direction="column">
            <RecentlyPlayedCarousel
              title={
                <Trans id="learn.continueLearningTitle">
                  Continue Learning
                </Trans>
              }
              items={recentPlayeds}
            />
            <EntityCarousel
              data-testid="courses-carousel"
              path="/learn/courses"
              title={<Trans id="learn.courseTitle">Courses</Trans>}
              items={courses}
            />
            <EntityCarousel
              data-testid="replays-carousel"
              path="/learn/replays"
              title={<Trans id="learn.latestClasses">Latest Classes</Trans>}
              items={replays}
            />
          </Stack>
        </Stack>
      </PageLayout>
    </HydrationBoundary>
  );
}
