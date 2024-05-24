import { EntityType } from '@/__generated__/API';
import { SearchEntitiesQuery } from '@/api/entities/search-query';
import { GraphQLResult } from '@aws-amplify/api';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables,
} from '@/api/entities/query-options';
import { MediaCarousel } from './components/media-carousel';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import compact from 'lodash-es/compact';

// import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
// import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
// import { ListRecentPlayed } from './graphql/queries/list-recent-played.generated';

const courseVariables: SearchEntitiesFilterInput = {
  type: [EntityType.COURSE],
};

const replayVariables: SearchEntitiesFilterInput = {
  type: [EntityType.REPLAY],
};

export default async function LearnPage() {
  const queryClient = getServerQueryClient();
  const graphqlClient = getServerGraphqlClient();
  // const authSession = await fetchAuthSessionServer();
  // const isSignedIn = getIsSignedInServer();

  const [courses, replays /* recentPlayed */] = await Promise.all([
    queryClient.fetchQuery({
      queryKey: searchEntitiesQueryKey(courseVariables),
      async queryFn() {
        // const { data: entities, errors } =
        //   await graphqlClient.queries.searchEntities(
        //     searchEntitiesVariables(courseVariables)
        //   );

        // TODO: Switch back to searchEntities query when selectionSet with custom queries is available in aws sdk
        const { data, errors } = (await graphqlClient.graphql({
          query: SearchEntitiesQuery,
          variables: searchEntitiesVariables(courseVariables),
        })) as GraphQLResult<{ searchEntities: SearchEntityItem[] }>;

        if (errors?.length) {
          throw errors;
        }
        return compact(data.searchEntities) as SearchEntityItem[];
      },
    }),
    queryClient.fetchQuery({
      queryKey: searchEntitiesQueryKey(replayVariables),
      async queryFn() {
        // const { data: entities, errors } =
        //   await graphqlClient.queries.searchEntities(
        //     searchEntitiesVariables(replayVariables)
        //   );

        // TODO: Switch back to searchEntities query when selectionSet with custom queries is available in aws sdk
        const { data, errors } = (await graphqlClient.graphql({
          query: SearchEntitiesQuery,
          variables: searchEntitiesVariables(replayVariables),
        })) as GraphQLResult<{ searchEntities: SearchEntityItem[] }>;

        if (errors?.length) {
          throw errors;
        }
        return compact(data.searchEntities) as SearchEntityItem[];
      },
    }),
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
    <HydrationBoundary state={dehydrate(queryClient)}>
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
