// import { fetchAuthSessionServer } from '@/actions/fetch-auth-session-server';
// import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
// import { EntityType } from '@/__generated__/API';
// import { ListEntityData } from '@/app/[lang]/(shell)/learn/types';
// import { ListRecentPlayed } from './graphql/queries/list-recent-played.generated';
// import { ListEntities } from './graphql/queries/list-entities.generated';
import { PageLayout } from '@/components/layouts/page-layout';
// import { fetchGraphqlQuery, getServerQueryClient } from '@/utils/react-query-server';
import Stack from '@mui/material/Stack';
// import { MediaCarousel } from './components/media-carousel';
// import { Trans } from '@lingui/macro';
// import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { LearnOutline } from './components/learn-outline';


export default async function LearnPage() {
  // const authSession = await fetchAuthSessionServer();
  // const isSignedIn = getIsSignedInServer();

  // const [courses, replays, recentPlayed] = await Promise.all([
  //   fetchGraphqlQuery(ListEntities, {
  //     filter: {
  //       entityType: { eq: EntityType.COURSE },
  //     },
  //   }),
  //   fetchGraphqlQuery(ListEntities, {
  //     filter: {
  //       entityType: { eq: EntityType.REPLAY },
  //     },
  //   }),
  //   isSignedIn
  //     ? fetchGraphqlQuery(ListRecentPlayed, {
  //         owner: authSession.userSub ?? '',
  //         withEntity: true,
  //         filter: {
  //           recentPlayedChildrenRecentPlayedEntityId: {
  //             attributeExists: false,
  //           },
  //           // or: [
  //           //   { entityType: { eq: EntityType.REPLAY } },
  //           //   { entityType: { eq: EntityType.COURSE } },
  //           // ],
  //         },
  //       })
  //     : undefined,
  // ]);

  // const recentPlayedEntities = recentPlayed?.listRecentPlayed?.items.map(
  //   (item) => item?.entity
  // ) as ListEntityData;

  return (
    <PageLayout>
      <Stack spacing={4} direction="column">
        <LearnOutline />
      </Stack>
    </PageLayout>
  );
}
