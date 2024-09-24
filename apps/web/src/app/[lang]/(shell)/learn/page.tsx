import { EntityType } from '@/__generated__/API';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { browseEntities } from '@/api/entities/browse-entities';
import { PageLayout } from '@/components/layouts/page-layout';
import { getI18nServer } from '@/i18n/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import { getRecentlyPlayed } from './api/recently-played/get-recently-played';
import { ChallengeCard } from './components/challenges/challenge-card';
import { EntityCarousel } from './components/entities/entity-carousel';
import LiveInlinePlayback from './components/playback/live-inline-playback';
import { RecentlyPlayedCarousel } from './components/recently-played/recently-played-carousel';

export default async function LearnPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);
  const user = await getCurrentUserServer();
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  if (user) {
    // Only prefetch recently played for users
    queryClient.prefetchQuery(getRecentlyPlayed(graphqlClient, user.id, 12));
  }
  queryClient.prefetchQuery(
    browseEntities(graphqlClient, EntityType.COURSE, {
      sortField: 'publishAt',
      sortDirection: 'DESC'
    })
  );
  queryClient.prefetchQuery(
    browseEntities(graphqlClient, EntityType.REPLAY, {
      sortField: 'publishAt',
      sortDirection: 'DESC'
    })
  );
  queryClient.prefetchQuery(
    browseEntities(graphqlClient, EntityType.CHALLENGE, {
      sortField: 'publishAt',
      sortDirection: 'DESC'
    })
  );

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
            />
            <EntityCarousel
              data-testid="courses-carousel"
              path="/learn/courses"
              title={<Trans id="learn.courseTitle">Courses</Trans>}
              entityType={EntityType.COURSE}
              sortField="publishAt"
              sortDirection="DESC"
            />
            <EntityCarousel
              data-testid="replays-carousel"
              path="/learn/replays"
              title={<Trans id="learn.latestClasses">Latest Classes</Trans>}
              entityType={EntityType.REPLAY}
              sortField="publishAt"
              sortDirection="DESC"
            />
            <EntityCarousel
              data-testid="challenges-carousel"
              path="/learn/challenges/active"
              title={<Trans id="learn.challenges">Challenges</Trans>}
              Component={ChallengeCard}
              entityType={EntityType.CHALLENGE}
              sortField="publishAt"
              sortDirection="DESC"
            />
          </PageLayout>
        </HydrationBoundary>
      </PageLayout>
    </Box>
  );
}
