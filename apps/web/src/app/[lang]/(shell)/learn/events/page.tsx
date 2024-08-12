import { EntityType } from '@/__generated__/API';
import { listEntities } from '@/api/entities/list-server';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { EntityGrid } from '../components/entities/entity-grid';
import { PageLayout } from '@/components/layouts/page-layout';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

const variables: ListEntitiesFilterInput = { entityType: EntityType.EVENT };

export default async function EventsPage() {
  await listEntities(variables);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <PageLayout
        PageTitleProps={{
          title: <Trans id="learn.eventsTitle">Upcoming Event</Trans>
        }}
        PageBreadcrumbsProps={{
          breadcrumbs: [
            {
              label: <Trans id="learn.title">Learn</Trans>,
              href: '/learn'
            }
          ]
        }}
      >
        <EntityGrid
          variables={variables}
          EmptyStateProps={{
            title: <Trans id="events.emptyStateTitle">No event found</Trans>,
            subtitle: (
              <Trans id="events.emptyStateSubtitle">
                Browse from our popular topics and courses below
              </Trans>
            )
          }}
        />
      </PageLayout>
    </HydrationBoundary>
  );
}
