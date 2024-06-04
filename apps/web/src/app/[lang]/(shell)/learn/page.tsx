import { EntityType } from '@/__generated__/API';
import { searchEntities } from '@/api/entities/search-server';
import { keyBy } from 'lodash-es';
import { listRecentlyPlayedWithEntities } from './api/recently-played/list-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { MediaCarousel } from './components/media-carousel';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';

/*
After breaking changes to the searchEntities query
we will need to fetch courses and replays from the listEntitiesByType
custom query. Commenting out now so that the app will load
in the interim. 

listRecentlyPlayed will also need to be updated to use
the listRecentlyPlayedsByOwnerAndLastPlayedAt query, then fetch
the full entity after navigating to the correct learn page.
*/

export default async function LearnPage() {
  // const [courses, replays, recentPlayedWithEntities] = await Promise.all([
    // searchEntities(courseVariables),
    // searchEntities(replayVariables),
    // listRecentlyPlayedWithEntities(),
  // ]);

  // const playbackPercentageMap =
  //   recentPlayedWithEntities.recentlyPlayed?.reduce<Record<string, number>>(
  //     (prev, curr) => ({ ...prev, [curr.entityId]: curr.playbackPercentage }),
  //     {}
  //   ) ?? {};

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout>
        <Stack spacing={4} direction="column">
          <Stack spacing={4} direction="column">
            {/* <MediaCarousel
              title={
                <Trans id="learn.continueLearningTitle">
                  Continue Learning
                </Trans>
              }
              items={recentPlayedWithEntities.entities}
              playbackPercentageMap={playbackPercentageMap}
            />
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
            /> */}
          </Stack>
        </Stack>
      </PageLayout>
    </HydrationBoundary>
  );
}
