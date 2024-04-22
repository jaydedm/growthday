import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaLayout } from '../components/media-layout';
import {
  SearchMedia,
  SearchMediaQueryVariables,
} from '../graphql/queries/search-media.generated';

const variables: SearchMediaQueryVariables = {
  filter: {
    entityType: { eq: 'COURSE' },
  },
};

const dataKey = 'searchMedia';

export default async function ReplaysPage() {
  await prefetchGraphqlInfiniteQuery(dataKey, SearchMedia, variables);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaLayout
        title={<Trans id="learn.replayTitle">Replays</Trans>}
        dataKey={dataKey}
        query={SearchMedia}
        variables={variables}
        emptyState={{
          title: <Trans id="replays.emptyStateTitle">No replays found</Trans>,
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
