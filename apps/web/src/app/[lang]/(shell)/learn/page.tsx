import { EntityType } from '@/__generated__/API';
import { listChallenges } from '@/api/challenges/list-server';
import { listEntities } from '@/api/entities/list-server';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerQueryClient } from '@/libs/react-query/server';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { listRecentlyPlayeds } from './api/recently-played/list-server';
import { ChallengeCard } from './components/challenges/challenge-card';
import { EntityCarousel } from './components/entities/entity-carousel';
import LiveInlinePlayback from './components/playback/live-inline-playback';
import { RecentlyPlayedCarousel } from './components/recently-played/recently-played-carousel';

export default async function LearnPage() {
  const [recentPlayeds, courses, replays, challenges] = await Promise.all([
    listRecentlyPlayeds(),
    listEntities({ entityType: EntityType.COURSE }),
    listEntities({ entityType: EntityType.REPLAY }),
    listChallenges()
  ]);

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <Suspense>
        <LiveInlinePlayback />
      </Suspense>

      <PageLayout
        PageTitleProps={{ title: <Trans id="learn.title">Learn</Trans> }}
      >
        <HydrationBoundary state={dehydrate(getServerQueryClient())}>
          <PageLayout StackProps={{ spacing: 4 }}>
            <RecentlyPlayedCarousel
              data-testid="recently-played-carousel"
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
            <EntityCarousel
              data-testid="challenges-carousel"
              path="/learn/challenges/active"
              title={<Trans id="learn.challenges">Challenges</Trans>}
              items={challenges}
              Component={ChallengeCard}
            />
          </PageLayout>
        </HydrationBoundary>
      </PageLayout>
    </Box>
  );
}
