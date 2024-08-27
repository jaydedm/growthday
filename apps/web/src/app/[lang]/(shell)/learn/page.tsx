import { EntityType } from '@/__generated__/API';
import { listChallenges } from '@/api/challenges/list-server';
import { listEntities } from '@/api/entities/list-server';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { listRecentlyPlayeds } from './api/recently-played/list-server';
import { ChallengeCard } from './components/challenges/challenge-card';
import { EntityCarousel } from './components/entities/entity-carousel';
import { RecentlyPlayedCarousel } from './components/recently-played/recently-played-carousel';

export default async function LearnPage() {
  // @ts-ignore
  const [recentPlayeds, courses, replays, challenges] = await Promise.all([
    listRecentlyPlayeds(),
    listEntities({ entityType: EntityType.COURSE }),
    listEntities({ entityType: EntityType.REPLAY }),
    listChallenges()
  ]);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout StackProps={{ spacing: 4 }}>
        <RecentlyPlayedCarousel
          data-testid="recently-played-carousel"
          title={
            <Trans id="learn.continueLearningTitle">Continue Learning</Trans>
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
  );
}
