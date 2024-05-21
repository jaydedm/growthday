import { EntityType } from '@/__generated__/API';
import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaLayout } from '../components/media-layout';
// import {
//   ListEntities,
//   ListEntitiesQueryVariables,
// } from '../graphql/queries/list-entities.generated';

const variables: any /* ListEntitiesQueryVariables */ = {
  filter: {
    entityType: { eq: EntityType.COURSE },
  },
};

export default async function CoursesPage() {
  // await prefetchGraphqlInfiniteQuery('entities', ListEntities, variables);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaLayout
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
