import { PageLayout } from '@/components/layouts/page-layout';
import { MediaGrid } from '../components/media-grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ListMediaQuery } from '../graphql/list-media-query.generated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { Trans } from '@lingui/macro';

export default async function CoursesPage() {
  const { data } = await graphqlServerClient().graphql({
    query: ListMediaQuery,
    variables: {
      includeCourses: true,
      includeReplays: false,
    },
  });

  const { courses } = data ?? {};

  // TODO: add infinite scroll

  return (
    <PageLayout>
      <Stack spacing={2} direction="column">
        <Typography variant="h5">
          <Trans id="learn.coursesTitle">Courses</Trans>
        </Typography>
        <MediaGrid media={courses} />
      </Stack>
    </PageLayout>
  );
}
