import { EntityType } from '@/__generated__/API';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { searchEntities } from '@/api/entities/search-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaLayout } from '../components/media-layout';

// const variables: SearchEntitiesFilterInput = {
//   entityType: [EntityType.REPLAY],
// };

export default async function ReplaysPage() {
  // await searchEntities(variables);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaLayout
        title={<Trans id="learn.classesTitle">Latest Classes</Trans>}
        variables={ { query: "test" }}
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
