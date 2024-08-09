import { EntityType } from '@/__generated__/API';
import { listEntities } from '@/api/entities/list-server';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { EntityGridLayout } from '../components/layouts/entity-grid-layout';

const variables: ListEntitiesFilterInput = { entityType: EntityType.REPLAY };

export default async function ReplaysPage() {
  await listEntities(variables);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <EntityGridLayout
        title={<Trans id="learn.classesTitle">Latest Classes</Trans>}
        variables={variables}
        emptyState={{
          title: <Trans id="replays.emptyStateTitle">No classes found</Trans>,
          subtitle: (
            <Trans id="replays.emptyStateSubtitle">
              Browse from our popular topics and courses below
            </Trans>
          )
        }}
      />
    </HydrationBoundary>
  );
}
