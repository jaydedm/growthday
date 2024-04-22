import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { MediaLayout } from '../components/media-layout';
// import {
//   SearchMedia,
//   SearchMediaQueryVariables,
// } from '../graphql/queries/search-media.generated';

// const variables: SearchMediaQueryVariables = {
//   filter: {
//     mediaType: { eq: 'COURSE' },
//   },
// };

const dataKey = 'searchMedia';

export default async function CoursesPage() {
  // await prefetchGraphqlInfiniteQuery(dataKey, SearchMedia, variables);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      {/* <MediaLayout
        title={<Trans id="learn.coursesTitle">Courses</Trans>}
        dataKey={dataKey}
        query={SearchMedia}
        variables={variables}
        emptyState={{
          title: <Trans id="courses.emptyStateTitle">No courses found</Trans>,
          subtitle: (
            <Trans id="courses.emptyStateSubtitle">
              Browse from our popular topics and courses below
            </Trans>
          ),
        }}
      /> */}
    </HydrationBoundary>
  );
}
