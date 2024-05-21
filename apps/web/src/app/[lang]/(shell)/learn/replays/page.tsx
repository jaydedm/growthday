import { EntityType } from '@/__generated__/API';
// import {
//   ListEntities,
//   ListEntitiesQueryVariables,
// } from '../graphql/queries/list-entities.generated';
import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaLayout } from '../components/media-layout';

const variables: any /* ListEntitiesQueryVariables */ = {
  filter: {
    entityType: { eq: EntityType.REPLAY },
  },
};

export default async function ReplaysPage() {
  // await prefetchGraphqlInfiniteQuery('entities', ListEntities, variables);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaLayout
        title={<Trans id="learn.classesTitle">Latest Classes</Trans>}
        variables={variables}
        emptyState={{
          title: <Trans id="replays.emptyStateTitle">No classes found</Trans>,
          subtitle: (
            <Trans id="replays.emptyStateSubtitle">
              Browse from our popular topics and courses below
            </Trans>
          ),
        }}
      />
    </HydrationBoundary>
  );
}
