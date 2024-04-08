import { graphqlServerClient } from '@/utils/amplify-utils-server';
import type {
  GeneratedQuery,
  GraphQLOptionsV6,
} from '@aws-amplify/api-graphql';
import { Trans } from '@lingui/macro';
import { MediaLayout } from '../components/media-layout';
import {
  ListMediaQuery,
  ListMediaQueryQuery,
  ListMediaQueryQueryVariables,
} from '../graphql/list-media-query.generated';

const graphqlOptions: GraphQLOptionsV6<
  unknown,
  GeneratedQuery<ListMediaQueryQueryVariables, ListMediaQueryQuery>
> = {
  query: ListMediaQuery,
  variables: {
    includeCourses: false,
    includeReplays: true,
  },
};

export default async function ReplaysPage() {
  const { data } = await graphqlServerClient().graphql(graphqlOptions);

  const { replays } = data ?? {};

  return (
    <MediaLayout
      title={<Trans id="learn.replayTitle">Replays</Trans>}
      initialData={replays}
      infiniteScrollOptions={{ ...graphqlOptions, dataKey: 'replays' }}
      emptyState={{
        title: <Trans id="replays.emptyStateTitle">No replays found</Trans>,
        subtitle: (
          <Trans id="replays.emptyStateSubtitle">
            Browse from our popular topics and courses below
          </Trans>
        ),
      }}
    />
  );
}
