import { EntityType } from '@/__generated__/API';
import { fetchUserAttributesServer } from '@/actions/fetch-user-attributes-server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables,
} from '@/api/entities/query-options';
import { SearchEntitiesQuery } from '@/api/entities/search-query';
import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import { FireIcon } from '@/assets/icons/menu/fire-icon';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { GraphQLResult } from '@aws-amplify/api';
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

function createVariables(
  endOfDayTime: string,
  type: EntityType[]
): SearchEntitiesFilterInput {
  return {
    type,
    sortFields: ['publishAt'],
  };
}

export default async function Home() {
  const queryClient = getServerQueryClient();
  const graphqlClient = getServerGraphqlClient();
  const user = getIsSignedInServer() ? await fetchUserAttributesServer() : null;

  const timezone = user?.zoneinfo ?? 'UTC';
  const endOfDayTime = dayjs().tz(timezone).endOf('d').toISOString();

  // const dailyfireVariables = createVariables(endOfDayTime, [
  //   EntityType.DAILYFIRE,
  // ]);
  // const featuredVideoVariables = createVariables(endOfDayTime, [
  //   EntityType.FEATURED_VIDEO,
  // ]);
  //
  // const [dailyFires, featuredVideos /* recentPlayed */] = await Promise.all([
  //   queryClient.fetchQuery({
  //     queryKey: searchEntitiesQueryKey(dailyfireVariables),
  //     async queryFn() {
  //       // const { data: entities, errors } =
  //       //   await graphqlClient.queries.searchEntities(
  //       //     searchEntitiesVariables(courseVariables)
  //       //   );
  //
  //       // TODO: Switch back to searchEntities query when selectionSet with custom queries is available in aws sdk
  //       const { data, errors } = (await graphqlClient.graphql({
  //         query: SearchEntitiesQuery,
  //         variables: searchEntitiesVariables(dailyfireVariables),
  //       })) as GraphQLResult<{ searchEntities: SearchEntityItem[] }>;
  //
  //       if (errors?.length) {
  //         throw errors;
  //       }
  //       return compact(data.searchEntities) as SearchEntityItem[];
  //     },
  //   }),
  //   queryClient.fetchQuery({
  //     queryKey: searchEntitiesQueryKey(featuredVideoVariables),
  //     async queryFn() {
  //       // const { data: entities, errors } =
  //       //   await graphqlClient.queries.searchEntities(
  //       //     searchEntitiesVariables(courseVariables)
  //       //   );
  //
  //       // TODO: Switch back to searchEntities query when selectionSet with custom queries is available in aws sdk
  //       const { data, errors } = (await graphqlClient.graphql({
  //         query: SearchEntitiesQuery,
  //         variables: searchEntitiesVariables(featuredVideoVariables),
  //       })) as GraphQLResult<{ searchEntities: SearchEntityItem[] }>;
  //
  //       if (errors?.length) {
  //         throw errors;
  //       }
  //       return compact(data.searchEntities) as SearchEntityItem[];
  //     },
  //   }),
  // ]);
  //
  // const dailyfire = dailyFires?.[0];
  // const featuredVideo = featuredVideos?.[0];
  // const todoCount = compact([featuredVideo, dailyfire]).length;

  const todoCount = 2;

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
          {/*{dailyfire && <DailyFire entity={dailyfire} />}*/}
          {/*{featuredVideo && <FeaturedVideo entity={featuredVideo} />}*/}
        </Timeline>
      </PageLayout>
    </HydrationBoundary>
  );
}
