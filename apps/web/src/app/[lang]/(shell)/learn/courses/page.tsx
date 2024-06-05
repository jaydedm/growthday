import { EntityType } from '@/__generated__/API';
import { listEntities } from '@/api/entities/list-server';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaGridLayout } from '../components/media-grid-layout';

const variables: ListEntitiesFilterInput = { entityType: EntityType.COURSE };

export default async function CoursesPage() {
  await listEntities(variables);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaGridLayout
        title={<Trans id="learn.coursesTitle">Courses</Trans>}
        variables={variables}
        emptyState={{
          title: <Trans id="courses.emptyStateTitle">No courses found</Trans>,
          subtitle: (
            <Trans id="courses.emptyStateSubtitle">
              Browse from our popular topics and courses below
            </Trans>
          ),
        }}
      />
    </HydrationBoundary>
  );
}
