import { PageLayout } from '@/components/layouts/page-layout';
import Stack from '@mui/material/Stack';
import { MediaCarousel } from './components/media-carousel';
import { ListMediaQuery } from './graphql/list-media-query.generated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { Trans } from '@lingui/macro';

export default async function LearnPage() {

  const { data } = await graphqlServerClient().graphql({
    query: ListMediaQuery,
    variables: {
      includeCourses: true,
      includeReplays: true,
    },
  });

  const { courses, replays } = data ?? {};

  return (
    <PageLayout>
      <Stack spacing={4} direction="column">
        <MediaCarousel
          path="/learn/courses"
          title={<Trans id="learn.courseTitle">Courses</Trans>}
          media={courses}
        />
        <MediaCarousel
          path="/learn/replays"
          title={<Trans id="learn.replayTitle">Replays</Trans>}
          media={replays}
        />
      </Stack>
    </PageLayout>
  );
}
