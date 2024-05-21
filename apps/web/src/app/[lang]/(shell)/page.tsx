import { fetchUserAttributesServer } from '@/actions/fetch-user-attributes-server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import {
  EntityType,
  // SearchableEntitySortableFields,
  // SearchableSortDirection,
} from '@/__generated__/API';
// import {
//   SearchEntityQueryVariables,
//   SearchEntity,
// } from '@/app/[lang]/(shell)/learn/graphql/queries/search-entity.generated';
import compact from 'lodash-es/compact';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { DailyFire } from './components/home/daily-fire';
import { FeaturedVideo } from './components/home/featured-video';
import { FireIcon } from '@/assets/icons/menu/fire-icon';
import { PageLayout } from '@/components/layouts/page-layout';
import {
  fetchGraphqlQuery,
  getServerQueryClient,
} from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import Timeline from '@mui/lab/Timeline';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import '@/utils/extend-dayjs';

import dayjs from 'dayjs';

// function createVariables(
//   endOfDayTime: string,
//   entityType: EntityType
// ): SearchEntityQueryVariables {
//   return {
//     filter: {
//       entityType: { eq: entityType },
//       publishAt: {
//         lte: endOfDayTime,
//         exists: true,
//       },
//     },
//     // sort: [
//     //   {
//     //     field: SearchableEntitySortableFields.PublishAt,
//     //     direction: SearchableSortDirection.Desc,
//     //   },
//     // ],
//   };
// }

export default async function Home() {
  const user = getIsSignedInServer() ? await fetchUserAttributesServer() : null;

  const timezone = user?.zoneinfo ?? 'UTC';
  const endOfDayTime = dayjs().tz(timezone).endOf('d').toISOString();

  // const [dailyfireQuery, featuredVideoQuery] = await Promise.all([
  //   fetchGraphqlQuery(
  //     SearchEntity,
  //     createVariables(endOfDayTime, EntityType.DAILYFIRE)
  //   ),
  //   fetchGraphqlQuery(
  //     SearchEntity,
  //     createVariables(endOfDayTime, EntityType.FEATURED_VIDEO)
  //   ),
  // ]);

  // const dailyfire = dailyfireQuery?.entities?.items?.[0];
  // const featuredVideo = featuredVideoQuery?.entities?.items?.[0];
  // const todoCount = compact([featuredVideo, dailyfire]).length;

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
            {/* <FireIcon>{todoCount}</FireIcon> */}
          </Stack>
        </Stack>
        {/* <Timeline>
          {dailyfire && <DailyFire entity={dailyfire} />}
          {featuredVideo && <FeaturedVideo entity={featuredVideo} />}
        </Timeline> */}
      </PageLayout>
    </HydrationBoundary>
  );
}
