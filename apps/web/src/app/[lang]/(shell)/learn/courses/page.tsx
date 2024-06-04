import { EntityType } from '@/__generated__/API';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { searchEntities } from '@/api/entities/search-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaLayout } from '../components/media-layout';

// const variables: SearchEntitiesFilterInput = {
//   entityType: [EntityType.COURSE],
// };

export default async function CoursesPage() {
  // await searchEntities(variables);
  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaLayout
        title={<Trans id="learn.coursesTitle">Courses</Trans>}
        variables={{ query: "temp" }}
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
