import { EntityType } from '@/__generated__/API';
import { searchEntities } from '@/api/entities/search-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { MediaCarousel } from './components/media-carousel';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';

const courseVariables: SearchEntitiesFilterInput = {
  entityType: [EntityType.COURSE],
};

const replayVariables: SearchEntitiesFilterInput = {
  entityType: [EntityType.REPLAY],
};

export default async function LearnPage() {
  // const queryClient = getServerQueryClient();
  // const graphqlClient = getServerGraphqlClient();
  // const authSession = await fetchAuthSessionServer();
  // const isSignedIn = getIsSignedInServer();

  const [courses, replays /* recentPlayed */] = await Promise.all([
    searchEntities(courseVariables),
    searchEntities(replayVariables),
    // isSignedIn
    //   ? fetchGraphqlQuery(ListRecentPlayed, {
    //       owner: authSession.userSub ?? '',
    //       withEntity: true,
    //       filter: {
    //         recentPlayedChildrenRecentPlayedEntityId: {
    //           attributeExists: false,
    //         },
    //         // or: [
    //         //   { entityType: { eq: EntityType.REPLAY } },
    //         //   { entityType: { eq: EntityType.COURSE } },
    //         // ],
    //       },
    //     })
    //   : undefined,
  ]);

  // const recentPlayedEntities = recentPlayed?.listRecentPlayed?.items.map(
  //   (item) => item?.entity
  // ) as ListEntityData;

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Stack spacing={4} direction="column">
          <Stack spacing={4} direction="column">
            {/*<MediaCarousel*/}
            {/*  title={*/}
            {/*    <Trans id="learn.continueLearningTitle">*/}
            {/*      Continue Learning*/}
            {/*    </Trans>*/}
            {/*  }*/}
            {/*  items={recentPlayedEntities}*/}
            {/*/>*/}
            <MediaCarousel
              data-testid="courses-carousel"
              path="/learn/courses"
              title={<Trans id="learn.courseTitle">Courses</Trans>}
              items={courses}
            />
            <MediaCarousel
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
