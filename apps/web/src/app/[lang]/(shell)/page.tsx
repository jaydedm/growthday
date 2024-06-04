import { EntityType } from '@/__generated__/API';
import { fetchUserAttributesServer } from '@/actions/fetch-user-attributes-server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { getEntity } from '@/api/entities/get';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { searchEntities } from '@/api/entities/search-server';
import { FireIcon } from '@/assets/icons/menu/fire-icon';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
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
  
  /* After doing breaking changes to migrate Daily Fire and Featured Video
  to by their own calls to listEntityByType custom query,
  the logic below needs to be rewritten to pull daily fire 
  and featured video. Leaving the legacy fetch below for 
  easy reference */ 

  // const timezone = user?.zoneinfo ?? 'UTC';
  // const endOfDayTime = dayjs().tz(timezone).endOf('d').toISOString();
  // const filterInput: SearchEntitiesFilterInput = {
  //   entityType: [EntityType.DAILYFIRE, EntityType.FEATURED_VIDEO],
  //   sortFields: ['publishAt'],
  // };

  
  // const entities = await searchEntities(filterInput);
  // TODO: move this to search entity query as a filter type
  // const filteredEntities = entities.filter(
  //   (entity) => entity.publishAt && entity.publishAt <= endOfDayTime
  // );

  // const dailyFireSlugId = filteredEntities.find(
  //   (entity) => entity.entityType === EntityType.DAILYFIRE
  // )?.slugId;

  // const featuredVideoSlugId = filteredEntities.find(
  //   (entity) => entity.entityType === EntityType.FEATURED_VIDEO
  // )?.slugId;

  // const [dailyfire, featuredVideo] = await Promise.all([
  //   dailyFireSlugId ? getEntity({ slugId: dailyFireSlugId }) : undefined,
  //   featuredVideoSlugId
  //     ? getEntity({ slugId: featuredVideoSlugId })
  //     : undefined,
  // ]);

  // const todoCount = compact([featuredVideo, dailyfire]).length;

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
            <FireIcon>{0}</FireIcon>
          </Stack>
        </Stack>
        <Timeline>
          {/* Commenting this out until DF and FV are pulled from custom query resolvers... */}
          {/* {dailyfire && <DailyFire entity={dailyfire} />} */}
          {/* {featuredVideo && <FeaturedVideo entity={featuredVideo} />} */}
        </Timeline>
      </PageLayout>
    </HydrationBoundary>
  );
}
