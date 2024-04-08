import type {
  GeneratedQuery,
  GraphQLOptionsV6,
} from '@aws-amplify/api-graphql';
import { MediaLayout } from '../components/media-layout';
import {
  ListMediaQuery,
  ListMediaQueryQuery,
  ListMediaQueryQueryVariables,
} from '../graphql/list-media-query.generated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { Trans } from '@lingui/macro';

const graphqlOptions: GraphQLOptionsV6<
  unknown,
  GeneratedQuery<ListMediaQueryQueryVariables, ListMediaQueryQuery>
> = {
  query: ListMediaQuery,
  variables: {
    includeCourses: true,
    includeReplays: false,
  },
};

export default async function CoursesPage() {
  const { data } = await graphqlServerClient().graphql(graphqlOptions);

  const { courses } = data ?? {};

  return (
    <MediaLayout
      title={<Trans id="learn.coursesTitle">Courses</Trans>}
      initialData={courses}
      infiniteScrollOptions={{ ...graphqlOptions, dataKey: 'courses' }}
      emptyState={{
        title: <Trans id="courses.emptyStateTitle">No courses found</Trans>,
        subtitle: (
          <Trans id="courses.emptyStateSubtitle">
            Browse from our popular topics and courses below
          </Trans>
        ),
      }}
    />
  );
}
