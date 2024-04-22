import { PageLayout } from '@/components/layouts/page-layout';
import { fetchGraphqlQuery } from '@/utils/react-query-server';
import Stack from '@mui/material/Stack';
import { MediaCarousel } from './components/media-carousel';
import { SearchMedia } from './graphql/queries/search-media.generated';
import { Trans } from '@lingui/macro';

export default async function LearnPage() {
  const [courses, replays] = await Promise.all([
    fetchGraphqlQuery(SearchMedia, {
      filter: {
        entityType: { eq: 'COURSE' },
      },
    }),
    fetchGraphqlQuery(SearchMedia, {
      filter: {
        entityType: { eq: 'REPLAY' },
      },
    }),
  ]);
  return (
    <PageLayout>
      <Stack spacing={4} direction="column">
        <MediaCarousel
          path="/learn/courses"
          title={<Trans id="learn.courseTitle">Courses</Trans>}
          media={courses?.searchEntities}
        />
        <MediaCarousel
          path="/learn/replays"
          title={<Trans id="learn.replayTitle">Replays</Trans>}
          media={replays?.searchEntities}
        />
      </Stack>
    </PageLayout>
  );
}
