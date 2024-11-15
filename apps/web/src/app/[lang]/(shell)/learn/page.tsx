import { EntityImageType, EntityType } from '@/__generated__/API';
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
import { listRecentlyPlayed } from './api/recently-played/list-recently-played';
import { ChallengeCard } from './components/challenges/challenge-card';
import { EntityCarousel } from './components/entities/entity-carousel';
import { RecommendationsEntityCarousel } from './components/entities/recommendations-entity-carousel';
import { SuspenseCarousel } from './components/entities/suspense-carousel';
import LiveInlinePlayback from './components/playback/live-inline-playback';
import { RecentlyPlayedCarousel } from './components/recently-played/recently-played-carousel';
import { LiveEventCard } from './components/live-events/live-event-card';
import { getEntitlements } from '@/entitlements/server/get-entitlements';
import { isUserDev } from '@/utils/acl';
import { SelectUserEntitlements } from '@/entitlements/devtools/select-user-entitlements';

const NUMBER_OF_ITEMS = 16;
export default async function LearnPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const lang = props.params?.lang || 'en';
  await getI18nServer(lang);
  const user = await getCurrentUserServer();
  const isDevUser = isUserDev(user);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const { isUltraUser, isCHPCUser } = await getEntitlements();

  if (user) {
    // Only prefetch recently played for users
    queryClient.prefetchQuery(listRecentlyPlayed(graphqlClient, user.id, 12));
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
  // Masterclasses shelf
  queryClient.prefetchQuery(
    browseEntities(graphqlClient, EntityType.COURSE, {
      tags: ['masterclass'],
      sortField: 'publishAt',
      sortDirection: 'DESC'
    })
  );

  if (isUltraUser) {
    queryClient.prefetchQuery(
      browseEntities(graphqlClient, EntityType.REPLAY, {
        tags: ['ultra'],
        sortField: 'publishAt',
        sortDirection: 'DESC'
      })
    );

    queryClient.prefetchQuery(
      browseEntities(graphqlClient, EntityType.COURSE, {
        tags: ['ultra'],
        sortField: 'publishAt',
        sortDirection: 'DESC'
      })
    );
  }

  if (isCHPCUser) {
    queryClient.prefetchQuery(
      browseEntities(graphqlClient, EntityType.REPLAY, {
        tags: ['chpc'],
        sortField: 'publishAt',
        sortDirection: 'DESC'
      })
    );

    queryClient.prefetchQuery(
      browseEntities(graphqlClient, EntityType.COURSE, {
        tags: ['chpc'],
        sortField: 'publishAt',
        sortDirection: 'DESC'
      })
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <Suspense>
        <LiveInlinePlayback />
      </Suspense>

      <PageLayout
        PageTitleProps={{ title: <Trans id="learn.title">Learn</Trans> }}
      >
        <PageLayout StackProps={{ spacing: 4 }}>
          <HydrationBoundary state={dehydrate(queryClient)}>
            <SuspenseCarousel
              component={RecentlyPlayedCarousel}
              data-testid="recently-played-carousel"
              title={
                <Trans id="learn.continueLearningTitle">
                  Continue Learning
                </Trans>
              }
            />
            <SuspenseCarousel
              component={EntityCarousel}
              title={<Trans id="learn.eventsTitle">Upcoming Workshops</Trans>}
              data-testid="events-carousel"
              path="/learn/events"
              entityType={EntityType.EVENT}
              sortField="publishAt"
              sortDirection="DESC"
              Component={LiveEventCard}
            />
            <SuspenseCarousel
              component={EntityCarousel}
              title={<Trans id="learn.courseTitle">Courses</Trans>}
              data-testid="courses-carousel"
              path="/learn/courses"
              entityType={EntityType.COURSE}
              sortField="publishAt"
              sortDirection="DESC"
            />
            <SuspenseCarousel
              component={EntityCarousel}
              data-testid="replays-carousel"
              path="/learn/replays"
              title={<Trans id="learn.latestClasses">Latest Classes</Trans>}
              entityType={EntityType.REPLAY}
              sortField="publishAt"
              sortDirection="DESC"
              carouselProps={{
                xs: { slidesPerView: 2 },
                sm: { slidesPerView: 3 },
                md: { slidesPerView: 6 },
                lg: { slidesPerView: 7 },
                xl: { slidesPerView: 7 },
                skeletonAspectRatio: [6, 7]
              }}
              entityCardProps={{
                imageSelectionOrder: [
                  EntityImageType.PORTRAIT,
                  EntityImageType.THUMBNAIL,
                  EntityImageType.TITLE,
                  EntityImageType.LANDSCAPE,
                  EntityImageType.BACKGROUND
                ],
                aspectRatio: [6, 7]
              }}
            />
            <SuspenseCarousel
              component={RecommendationsEntityCarousel}
              data-testid="top-pics-recs"
              recommenderType={'TOP_PICKS'}
              entityTypes={[]}
              numItems={NUMBER_OF_ITEMS}
              title={<Trans id="learn.topPicks">Top Picks For You</Trans>}
            />
            <SuspenseCarousel
              component={RecommendationsEntityCarousel}
              data-testid="trending-recs"
              recommenderType={'TRENDING_NOW'}
              entityTypes={[]}
              numItems={NUMBER_OF_ITEMS}
              title={<Trans id="learn.trending">Trending</Trans>}
            />
            <SuspenseCarousel
              component={RecommendationsEntityCarousel}
              data-testid="popular-recs"
              recommenderType={'MOST_POPULAR'}
              entityTypes={[]}
              numItems={NUMBER_OF_ITEMS}
              title={<Trans id="learn.popular">Popular</Trans>}
            />
            <SuspenseCarousel
              component={EntityCarousel}
              title={
                <Trans id="learn.masterclassesTitle">
                  GrowthDay Masterclass Series
                </Trans>
              }
              data-testid="masterclasses-carousel"
              path="/learn/courses/tag/masterclass"
              entityType={EntityType.COURSE}
              tags={['masterclass']}
              sortField="publishAt"
              sortDirection="DESC"
            />
            <SuspenseCarousel
              carouselProps={{
                skeletonAspectRatio: [3, 4]
              }}
              component={EntityCarousel}
              data-testid="challenges-carousel"
              path="/learn/challenges/active"
              title={<Trans id="learn.challenges">Challenges</Trans>}
              Component={ChallengeCard}
              entityType={EntityType.CHALLENGE}
              sortField="publishAt"
              sortDirection="DESC"
            />

            {isUltraUser || isDevUser && (
              <>
                <SuspenseCarousel
                  component={EntityCarousel}
                  title={
                    <Trans id="learn.ultraReplaysTitle">
                      Ultra Replays
                    </Trans>
                  }
                  data-testid="ultra-replay-carousel"
                  path="/learn/replays/tag/ultra"
                  entityType={EntityType.REPLAY}
                  tags={['ultra']}
                  sortField="publishAt"
                  sortDirection="DESC"
                />
                <SuspenseCarousel
                  component={EntityCarousel}
                  title={
                    <Trans id="learn.ultraCoursesTitle">
                      Ultra Courses
                    </Trans>
                  }
                  data-testid="ultra-course-carousel"
                  path="/learn/courses/tag/ultra"
                  entityType={EntityType.COURSE}
                  tags={['ultra']}
                  sortField="publishAt"
                  sortDirection="DESC"
                />
              </>
            )}

            {isCHPCUser || isDevUser && (
              <>
                <SuspenseCarousel
                  component={EntityCarousel}
                  title={
                    <Trans id="learn.chpcReplaysTitle">
                      CHPC Replays
                    </Trans>
                  }
                  data-testid="ultra-replay-carousel"
                  path="/learn/replays/tag/ultra"
                  entityType={EntityType.REPLAY}
                  tags={['chpc']}
                  sortField="publishAt"
                  sortDirection="DESC"
                />
                <SuspenseCarousel
                  component={EntityCarousel}
                  title={
                    <Trans id="learn.chpcCoursesTitle">
                      CHPC Courses
                    </Trans>
                  }
                  data-testid="chpc-course-carousel"
                  path="/learn/courses/tag/chpc"
                  entityType={EntityType.COURSE}
                  tags={['chpc']}
                  sortField="publishAt"
                  sortDirection="DESC"
                />
              </>
            )}
            
          </HydrationBoundary>
        </PageLayout>
      </PageLayout>
    </Box>
  );
}
